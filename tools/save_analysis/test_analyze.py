"""Run with python -m unittest discover -s tools/save_analysis -v."""
import base64
import gzip
import json
import struct
import tempfile
import unittest
from decimal import Decimal
from pathlib import Path

from analyze import Save, compare, decode, differences, main


class SaveAnalysisTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = Path(self.temp.name) / 'export.txt'

    def write(self, payload, marker=4):
        raw = payload.encode('utf-8')
        self.path.write_text(base64.b64encode(gzip.compress(struct.pack('<II', marker, len(raw)) + raw)).decode())
        return self.path

    def test_precision_and_metadata(self):
        path = self.write('{"version":"0.90.2.4"}\n{"compatibility_version":41}\n{"timestamp":1796972736.081}\n{"save_name":"A","amount_have":1.234567890123456789e400}\n\x00')
        save = decode(path)
        self.assertEqual(save.records['A']['amount_have'], Decimal('1.234567890123456789e400'))
        self.assertEqual(save.record_count, 4)
        self.assertEqual(save.metadata['timestamp'], Decimal('1796972736.081'))
        self.assertEqual(save.warnings, [])

    def test_duplicate_record(self):
        with self.assertRaisesRegex(ValueError, 'line 2.*duplicate save_name'):
            decode(self.write('{"save_name":"A"}\n{"save_name":"A"}'))

    def test_duplicate_json_key(self):
        with self.assertRaisesRegex(ValueError, 'Duplicate JSON key'):
            decode(self.write('{"save_name":"A","level":1,"level":2}'))

    def test_invalid_header(self):
        with self.assertRaisesRegex(ValueError, 'Unsupported header'):
            decode(self.write('{"save_name":"A"}', 3))

    def test_corrupt_input(self):
        self.path.write_text('not base64!')
        with self.assertRaisesRegex(ValueError, 'export.txt'):
            decode(self.path)

    def test_missing_null_and_lists(self):
        rows = list(differences({'x': None, 'z': [1, 2]}, {'y': None, 'z': [1]}))
        self.assertEqual([(r['path'], r['kind']) for r in rows], [('/x', 'removed'), ('/y', 'added'), ('/z/1', 'removed')])
        self.assertIn('before', rows[0])
        self.assertNotIn('after', rows[0])

    def test_numeric_types_and_bool(self):
        self.assertEqual(list(differences(1, Decimal('1.0'))), [])
        self.assertEqual(len(list(differences(True, 1))), 1)

    def test_pointer_escaping(self):
        self.assertEqual(list(differences({'a/b~c': 0}, {'a/b~c': 1}))[0]['path'], '/a~1b~0c')

    def test_partial_schema(self):
        a = Save({}, {'A': {'amount_have': 1}}, 1, [])
        b = Save({}, {'A': {'amount_have': 2}, 'B': {}}, 2, [])
        report = compare(a, b, True)
        self.assertEqual(report['added_records'], ['B'])
        self.assertTrue(report['warnings'])
        self.assertEqual(report['upgrades'][0]['after'], 2)
        self.assertEqual(len(report['all_changes']), 2)

    def test_nested_adaptation_progress(self):
        def save(progress):
            return Save({}, {'Splice': {'crew_save': {'splice_first': {'adaptation_upgrades': {'AMasteryGain2': {'progress': progress}}}}}}, 1, [])
        report = compare(save(Decimal('1e33')), save(Decimal('1.0000000000000001e33')))
        self.assertEqual(report['crew'][0]['path'], '/Splice/crew_save/splice_first/adaptation_upgrades/AMasteryGain2/progress')
        self.assertEqual(report['crew'][0]['after'], Decimal('1.0000000000000001e33'))


if __name__ == '__main__':
    unittest.main()
