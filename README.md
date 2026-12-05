# TMWI install site

One HTML file per page, shared files in `assets/`.

```
index.html                         devices / install / update / help
support.html                       support & FAQ
nodemcu.html                       NodeMCU flasher & USB manager (Web Serial)
tutorials/index.html               tutorial list
tutorials/pgn6401v-gpon-sn.html    one tutorial
assets/style.css  nav.js  logo.png shared by every page
assets/nodemcu.css  nodemcu.js     loaded only by nodemcu.html
```

- **Menu:** edit `MENU` in `assets/nav.js`. Links there are relative to the site root.
- **New tutorial:** copy `tutorials/pgn6401v-gpon-sn.html`, add it to `MENU` and to the list in `tutorials/index.html`.
- **Run locally:** `python3 -m http.server` in this folder, then open http://localhost:8000
- Search for `TODO` to find the details only you can fill in (download link, NodeMCU firmware URL).
