# Aevum

**DES 112 — UC Davis — Fall 2026**
Designed by: **Mona Obaid**

*Aevum* is Latin for an age, a lifetime, or eternity. Working title: The Melting Day.

A scroll through three thousand years of water clocks that ends with your own time, measured in water.

The project began as a water-clock planner (attempts 1–10), became a personal river of memories, and after critique became a history of six water clocks: Karnak, Athens, Alexandria, Kaifeng, al-Jazari's elephant clock and Korea's self-striking clock.

## Links

- Live app: https://des112-f26.github.io/des112-aevum/app/
- Documentation website: https://des112-f26.github.io/des112-aevum/
- Are.na board: https://www.are.na/ui-ux-uc-davis-v4s7pns60my/aevum-the-flow-of-time
- Repository: https://github.com/des112-f26/des112-aevum

## Repository structure

| Path | What it holds |
| --- | --- |
| `README.md` | This file: description, links, tools, credits and AI disclosure |
| `src/` | App source: `src/index.html` (the app), `src/audio/` (the six clocks' music), `src/score-engine.js` (the code that composes and records that music), `src/icon/` (the scripts that drew the icons) |
| `docs/index.html` | Documentation website |
| `docs/assets/` | Images, identity files and the screen recording (`assets/video/demo.mp4`) |
| `docs/app/` | The working app: `index.html` and `audio/` |

To publish: repository **Settings → Pages → Deploy from a branch → `main` / `docs`**.

## Platform

A web app for both a laptop and an iPhone-sized screen. Turn sound on: each clock has its own score, mixed for headphones. The app must be served over the web (GitHub Pages), not opened as a local file, so the music can load.

## Tools

- Claude (Anthropic) — design and code through prompting
- HTML, CSS, JavaScript, WebGL 2, Web Audio API (the music was composed in code, recorded offline in surround and shipped as MP3s)
- Google Fonts: Bodoni Moda, Brygada 1918, Ysabeau SC, Xanh Mono
- Are.na — visual research
- GitHub Pages — hosting

## AI disclosure

I designed and built the project by prompting Claude (Anthropic) and critiquing what it made, round after round. I decided the concept, the references, the look, the words and what was good enough; the AI wrote the code and offered options. I asked it to research and cross-check every historical fact, and I pushed back whenever something looked wrong or untrue.

## Credits

Research sources are listed in the documentation website's Reflection & Credits section. Historical photographs and drawings are from my research collection; Are.na references are credited on the Are.na board; app screens, renders, music and process boards are my own work.
