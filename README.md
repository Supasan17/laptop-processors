# Die Shot: laptop processors, decoded

Die Shot is a one-page field guide to current laptop processors from Apple, Intel, AMD and Qualcomm. It explains what's inside a chip, compares the current lineup using specs the makers publish, and suggests a chip based on how you use your computer.

It's written for people choosing a laptop who don't know terms like P-cores, TOPS or process nodes.

**Live site:** <https://supasan17.github.io/laptop-processors/>

## What's on the page

- **Interactive die map**: click a part of the chip to see what it does (performance and efficiency cores, cache, GPU, NPU, media engine, memory controller, I/O).
- **The four chip families**: Apple Silicon, Intel Core Ultra, AMD Ryzen AI and Snapdragon X.
- **Spec sheet**: 10 chips that you can filter by maker and sort by core count or NPU TOPS.
- **NPU chart**: NPU TOPS for each chip, with the 40 TOPS Copilot+ minimum marked.
- **Six numbers worth knowing**: core types, power envelope, integrated graphics, unified memory, process node, and ARM vs. x86.
- **Use-case tiers**: Everyday, Creator and Workstation.
- **Chip chooser**: three questions (main task, operating system, battery or performance) lead to a recommendation. It runs in your browser, stores nothing and needs no sign-up.

### Chips covered

| Maker    | Chips |
| -------- | ----- |
| Apple    | M4, M4 Max, M5 |
| Intel    | Core Ultra 7 258V, Core Ultra 9 285H, Core Ultra X9 388H |
| AMD      | Ryzen AI 9 HX 370, Ryzen AI Max+ 395 |
| Qualcomm | Snapdragon X Elite, Snapdragon X2 Elite Extreme |

## Run it locally

The site is plain HTML, CSS and JavaScript, with no build step and no dependencies.

```sh
git clone https://github.com/Supasan17/laptop-processors.git
cd laptop-processors
python -m http.server 5178
```

Then open <http://localhost:5178>.

## Project files

| File         | Contents |
| ------------ | -------- |
| `index.html` | Page structure and copy |
| `styles.css` | All styling |
| `app.js`     | Chip data, die map, spec table, NPU chart and chooser |
| `PRODUCT.md` | Product brief: audience, purpose and principles |

## About the data

- The specs (cores, core layout, GPU, NPU TOPS, process node) are the makers' own launch figures, current as of mid-2026.
- If a maker hasn't published a figure, the page shows "n/a" and doesn't estimate one. For example, Apple hasn't published a TOPS figure for the M5.
- The page has no benchmark scores or prices, and it lists chipmakers by name only, without logos.
- The data is kept up to date by hand in `app.js`.

Die Shot is an independent explainer. It isn't affiliated with Apple, Intel, AMD or Qualcomm.
