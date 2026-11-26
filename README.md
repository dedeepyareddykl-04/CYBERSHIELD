# CyberShield (static website)
Same site as https://dedeepyareddykl-04.github.io/Cybersheild/
Three files, no backend, no build step: index.html, style.css, script.js.

## Run on localhost
Option A (VS Code): install the "Live Server" extension, right-click index.html > "Open with Live Server".
Option B (terminal):  python -m http.server 8080   then open http://localhost:8080
(Double-clicking index.html also works.)

Quick test: click "Instant Demo Login" on the first screen.

## Notes
- Accounts, progress and feedback live in the browser's localStorage only (per device/browser).
- Passwords are stored in plain text in localStorage. Fine for a demo; do not reuse real passwords.
- Host free on GitHub Pages, Netlify or Vercel by uploading these three files.
