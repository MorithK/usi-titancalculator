# Offline save analysis

Standalone, read-only Python 3.10+ utility; no external packages, React integration or Supabase access. Run from the repository root:

```sh
python tools/save_analysis/analyze.py "save.txt"
python tools/save_analysis/analyze.py "before.txt" "after.txt" --full > comparison.json
python -m unittest discover -s tools/save_analysis -v
```

The first command reports metadata and counts. The second reports changes by system plus the complete recursive diff (omit --full for selected systems only). Decimal values are serialized as strings to preserve precision; integers remain JSON integers. Missing fields are distinct from null; added/removed records are listed separately; lists are compared by index, not semantic identity. Compare exports in chronological order using the saved timestamp, not filenames alone.

Grouped reports cover Veil/sector and Reactor progression, resource balances and saved per-second records, complete nested Splice/Crew changes, Synth recipes/modules, Compute, configuration (core, shard, tether and research settings), Warp, top-level upgrade fields and active research records. Saved rates are not independently calculated or necessarily current. Report sections can overlap; do not sum section counts. Active research can include legacy active flags; interpret using investment and unlock state. The full diff retains unknown fields and record additions/removals. No game-specific formula or causal inference is applied.

Decoder supports observed marker 4, eight-byte little-endian header and newline-delimited JSON with optional trailing NUL bytes. Header size mismatch is a warning; malformed encoding, duplicate record/JSON keys and unsupported headers are fatal with filename and record line where applicable. Optional unavailable sections warn without stopping the other comparisons. Use --traceback for fatal debugging. Per-record comparison failures are reported in warnings; inspect warnings before interpreting results.

Local validation 2026-12-11: 55 historical exports decoded, 54 adjacent comparisons sorted by embedded timestamp completed without exceptions or warnings, 10 synthetic unit tests passed. Raw player exports and generated reports are not committed. The tests use synthetic exports only; historical files are private local inputs. Future schema changes and semantic formula validation still require review. This is a structural comparison utility, not a stat resolver or simulator.
