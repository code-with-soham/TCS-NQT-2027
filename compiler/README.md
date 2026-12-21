# Local C++17 runner

Open the parent index.html. Choose a coding task and press Ctrl+Enter to run its test cases. Ctrl+Shift+Enter runs custom input. The first run loads the bundled compiler from disk. No package installation or server is required. Use a current Chromium browser with WebAssembly, workers and DecompressionStream.

The editor stores drafts and custom test fields in the planner's existing browser storage and JSON backups. The worker receives the source and test inputs. Each test starts a fresh WebAssembly instance with standard streams and no mounted directories. A worker is reused between runs and released after two idle minutes. The same compiled source can be run with new input without recompiling.

The runner targets wasm32-wasi, with 32-bit long and pointers. Use long long for 64-bit totals. The worker supplies a convenience bits/stdc++.h with common STL headers. Include other standard headers explicitly. GCC-only libraries, threads and thrown C++ exceptions are unsupported. Output comparisons preserve internal whitespace and ignore trailing whitespace at the end of output. The limits are 256 MiB of program memory, 64 KiB of combined output and three seconds per case. These practice checks do not reproduce the official grading environment.

## Bundled components

- [browsercc 0.1.1](https://github.com/BertalanD/browsercc) by Daniel Bertalan, MIT. The bundle adapts its compiler and linker to use preloaded WebAssembly modules and an in-memory sysroot. It also limits diagnostic capture and avoids copying unnecessary extra files to the linker.
- [browser_wasi_shim 0.4.2](https://github.com/bjorn3/browser_wasi_shim) by Bjorn3, MIT.
- The browsercc distribution supplies LLVM Clang, LLD, libc++, WASI libc and Emscripten glue. License texts are included in this directory.

The generated engine.js contains gzip-compressed compiler packages. It is intentionally loaded as a classic script so it can run from a local file. Edit worker.js or build.cjs and follow the build instructions at the top of build.cjs to regenerate it. The other source files, runner.js and cases.js, are used directly by the page.
