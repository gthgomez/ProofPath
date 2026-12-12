# Offline Python SQLite extension

The web and Android Pyodide directories include a copy of the unmodified
[sqlite3 wheel](https://cdn.jsdelivr.net/pyodide/v0.29.4/full/sqlite3-1.0.0-cp313-cp313-pyemscripten_2025_0_wasm32.whl)
for Pyodide 0.29.4 and [CPython 3.13.2](CPython-3.13.2.txt).
[SQLite is public domain](https://sqlite.org/copyright.html).
The sandbox asset script verifies each copy against the SHA-256 in
the installed pyodide-lock.json. Update both copies with the matching release
when changing Pyodide. The offline shell precaches wheels.
