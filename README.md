# c8creates.com

The c8 creative portfolio site: plain HTML and CSS, no build step.

- **Publishing:** every push to `main` goes live at https://c8creates.com through GitHub Pages (`.github/workflows/pages.yml`).
- **Contact form:** GitHub Pages can't send email, so the form opens the visitor's own email app with the message filled in.
- **Header animation:** `js/hypercube.js` draws a real four-dimensional cube in a turning field of stars. It pauses off screen, and people who ask their device for less motion get a still picture.
- **Preview locally:** `python3 -m http.server 8000`, then open http://localhost:8000.
