# BASICS Daily website

Static site (no build step). GitHub = storage only; hosted by Cloudflare Pages at https://845165.xyz
Installer + update files live in Cloudflare R2 at https://updates.845165.xyz (not in this repo).

* `config.js`  - updatesBase URL (where installers are stored)
* `releases.json` - list of versions shown on the site (updated by `npm run release` in the app project)
* `downloads.html` - "All versions" page
* `index.html`, `style.css`, `script.js` - the page
* `legal.html` - Terms & Privacy
* `assets/screenshot.png` - optional: add an app screenshot and it appears automatically
