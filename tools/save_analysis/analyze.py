"""Read-only USI export inspection and comparison (Python 3.10+)."""
import argparse
import base64
import gzip
import json
import struct
import sys
import traceback
from dataclasses import dataclass
from decimal import Decimal
from pathlib import Path

MISSING = object()


def unique_object(pairs):
    """Reject duplicate JSON keys rather than silently losing values."""
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"Duplicate JSON key: {key!r}")
        result[key] = value
    return result


def invalid_constant(value):
    raise ValueError(f"Non-finite JSON number: {value}")


@dataclass
class Save:
    metadata: dict
    records: dict
    record_count: int
    warnings: list


def decode(path):
    """Decode the observed eight-byte framed, newline-delimited export."""
    path = Path(path)
    try:
        raw = gzip.decompress(base64.b64decode(''.join(path.read_text(encoding='utf-8-sig').split()), validate=True))
        if len(raw) < 8:
            raise ValueError('Missing eight-byte header')
        marker, size = struct.unpack('<II', raw[:8])
        if marker != 4:
            raise ValueError(f'Unsupported header marker {marker}')
        payload = raw[8:]
        warnings = []
        if size != len(payload) and size != len(payload.rstrip(b'\x00')):
            warnings.append(f'Header size {size} differs from payload size {len(payload)}')
        records, metadata, count = {}, {}, 0
        for number, line in enumerate(payload.decode('utf-8').rstrip('\x00').splitlines(), 1):
            if not line.strip():
                continue
            try:
                row = json.loads(line, parse_float=Decimal, object_pairs_hook=unique_object, parse_constant=invalid_constant)
                if not isinstance(row, dict):
                    raise ValueError('Expected a JSON object')
                count += 1
                if 'save_name' in row:
                    key = row['save_name']
                    if not isinstance(key, str) or not key or key in records:
                        raise ValueError(f'Invalid or duplicate save_name: {key!r}')
                    records[key] = row
                else:
                    for key, value in row.items():
                        if key in metadata:
                            raise ValueError(f'Duplicate metadata key: {key!r}')
                        metadata[key] = value
            except Exception as exc:
                raise ValueError(f'JSON record line {number}: {exc}') from exc
        if not records:
            raise ValueError('No named records found')
        for key in ('version', 'compatibility_version', 'timestamp'):
            if key not in metadata:
                warnings.append(f'Missing metadata: {key}')
        return Save(metadata, records, count, warnings)
    except Exception as exc:
        raise ValueError(f'{path}: {exc}') from exc


def pointer(path):
    """JSON Pointer escaping, so even unusual game keys are unambiguous."""
    return ''.join('/' + str(x).replace('~', '~0').replace('/', '~1') for x in path)


def change(path, old, new):
    result = {'path': pointer(path), 'kind': 'added' if old is MISSING else 'removed' if new is MISSING else 'changed'}
    if old is not MISSING:
        result['before'] = old
    if new is not MISSING:
        result['after'] = new
    return result


def differences(old, new, path=()):
    """Recursive mapping/list diff; missing and explicit null are distinct."""
    if isinstance(old, dict) and isinstance(new, dict):
        for key in sorted(old.keys() | new.keys()):
            yield from differences(old.get(key, MISSING), new.get(key, MISSING), (*path, key))
    elif isinstance(old, list) and isinstance(new, list):
        for i in range(max(len(old), len(new))):
            yield from differences(old[i] if i < len(old) else MISSING, new[i] if i < len(new) else MISSING, (*path, i))
    elif old is MISSING or new is MISSING or old != new or isinstance(old, bool) != isinstance(new, bool):
        yield change(path, old, new)


def at(records, *path):
    value = records
    for key in path:
        if not isinstance(value, dict):
            return MISSING
        value = value.get(key, MISSING)
    return value


def select_changes(old, new, paths, warnings):
    result = []
    for path in paths:
        try:
            a, b = at(old, *path), at(new, *path)
            if a is MISSING and b is MISSING:
                warnings.append(f'Unavailable in both saves: {pointer(path)}')
                continue
            result.extend(differences(a, b, path))
        except Exception as exc:
            warnings.append(f'{pointer(path)}: {type(exc).__name__}: {exc}')
    return result


def summarize(save):
    return {'metadata': save.metadata, 'records': save.record_count, 'named_records': len(save.records), 'warnings': save.warnings}


def compare(before, after, full=False):
    a, b = before.records, after.records
    warnings = list(before.warnings) + list(after.warnings)
    if before.metadata.get('compatibility_version') != after.metadata.get('compatibility_version'):
        warnings.append('Compatibility version changed; interpret differences cautiously')
    report = {'before': summarize(before), 'after': summarize(after), 'warnings': warnings,
              'added_records': sorted(b.keys() - a.keys()), 'removed_records': sorted(a.keys() - b.keys())}
    # Keep schema-specific interpretations separate from the generic engine.
    sections = {
        'progression': [('VeilController',), ('PlayerInfo', 'unlocked_sections'), ('PlayerInfo', 'sectors_cleared_this_run'), ('ReactorController',)],
        'resources': [('PlayerInfo', 'resources_load'), ('PlayerInfo', 'resource_per_second')],
        'crew': [('Splice',)],
        'synth': [('Recipes',), ('Modules',), ('SynthModuleArea',)],
        'compute': [('TitanComputeController',)],
        'configuration': [('BattleFocus',), ('ResearchArea',), ('TetherWarpCore',), ('Warps', 'tether_target'), ('VoidDeviceArea',), ('PlayerInfo', 'cores_info_load'), ('PlayerInfo', 'ship')],
        'warp': [('Warps',)],
    }
    for section, paths in sections.items():
        report[section] = select_changes(a, b, paths, warnings)
    # Top-level upgrades cover research, fixtures, warp purchases, core, etc.
    fields = ('amount_have', 'amount_purchased', 'level', 'unlocked', 'locked', 'is_active', 'active', 'selected_nodes', 'auto_upgrade')
    report['upgrades'] = []
    report['research_active'] = []
    for key in sorted(a.keys() | b.keys()):
        try:
            if key in a and key in b:
                for field in fields:
                    x, y = at(a, key, field), at(b, key, field)
                    if x is not MISSING or y is not MISSING:
                        report['upgrades'].extend(differences(x, y, (key, field)))
            if key in b and b[key].get('is_active') is True and 'resources_in' in b[key]:
                report['research_active'].append({'key': key, 'record': b[key]})
        except Exception as exc:
            warnings.append(f'{pointer((key,))}: {type(exc).__name__}: {exc}')
    if full:
        report['all_changes'] = []
        for key in sorted(a.keys() | b.keys()):
            try:
                report['all_changes'].extend(differences(a.get(key, MISSING), b.get(key, MISSING), (key,)))
            except Exception as exc:
                warnings.append(f'{pointer((key,))}: {type(exc).__name__}: {exc}')
        report['metadata_changes'] = list(differences(before.metadata, after.metadata))
    return report


def decimal_json(value):
    if isinstance(value, Decimal):
        return str(value)
    raise TypeError(f'Cannot serialize {type(value).__name__}')


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('before', type=Path)
    parser.add_argument('after', type=Path, nargs='?')
    parser.add_argument('--full', action='store_true', help='Include all recursive record and metadata changes')
    parser.add_argument('--traceback', action='store_true', help='Print complete traceback on fatal errors')
    args = parser.parse_args(argv)
    try:
        before = decode(args.before)
        report = compare(before, decode(args.after), args.full) if args.after else summarize(before)
        print(json.dumps(report, default=decimal_json, indent=2, ensure_ascii=False))
        return 0
    except Exception as exc:
        print(f'{type(exc).__name__}: {exc}', file=sys.stderr)
        if args.traceback:
            traceback.print_exc()
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
