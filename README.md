# Nichita Bradu — Cybersecurity Portfolio

Personal portfolio landing page. Final-year cybersecurity student (Berlin) —
security engineering, GRC & operational resilience.

Live: https://nichitabradu.github.io

## Stack

Static site — hand-written HTML, CSS, and vanilla JS. No build step, no
dependencies, no trackers. Self-hosted fonts (Fraunces, Space Grotesk) so the
strict Content-Security-Policy needs no third-party origins.

```
index.html        # the page
css/style.css     # all styles
js/main.js        # load-time animations (terminal replay, count-up, decode)
assets/           # photo + woff2 fonts
```

## Local preview

```bash
python3 -m http.server 4173
# → http://localhost:4173
```
