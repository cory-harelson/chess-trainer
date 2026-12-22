# Chess engine (Stockfish)

Used by the chess trainer's Engine button (Review moves and This Position). The page requests these
files only after the button is switched on.

| File | Bytes | SHA-256 |
|---|---|---|
| `stockfish-19-lite-single.js` | 28,360 | `2ecba87750dc4dbd47085c1975610980f0cedba87ebab2e47a91f43ba5c3404c` |
| `stockfish-19-lite-single.wasm` | 1,845,971 | `ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de` |

- **What it is:** Stockfish.js 19.0.2, the "lite, single-threaded" WebAssembly build of Stockfish 19.
  The files are unmodified copies from the npm package
  [`stockfish@19.0.2`](https://www.npmjs.com/package/stockfish/v/19.0.2).
- **Why this build:** it is small, and it needs no special server headers (GitHub Pages can't send
  the ones the multi-threaded builds need).
- **License:** GNU GPL v3, full text in [`Copying.txt`](Copying.txt).
- **Source code:** https://github.com/nmrugg/stockfish.js (release
  [v19.0.2](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2)), based on
  https://github.com/official-stockfish/Stockfish.
- **To upgrade:** add the new files under a NEW name and change `ENG_URL` in `index.html`. The service
  worker (`sw.js`) keeps engine files after their first download and never re-checks them.
