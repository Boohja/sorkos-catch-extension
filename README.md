# Catch browser extension

One dependency-free Manifest V3 codebase builds the Chrome/Chromium and Firefox variants.

## Build

```text
npm run build -- --version=0.0.0
```

The output folders are:

- `build/chrome`
- `build/firefox`

Load `build/chrome` with **Load unpacked** on `chrome://extensions`. Load `build/firefox/manifest.json` as a temporary add-on from `about:debugging`.

Run `npm run check` to rebuild, validate both manifests, and syntax-check every JavaScript file.

## Releases and store publishing

Tags in the form `vX.Y.Z` create a GitHub release containing reproducible ZIP
packages for Chrome and Firefox. Store submission is a separate, manually
approved GitHub Actions workflow. The initial store listings and credentials
require one-time setup; see [docs/publishing.md](docs/publishing.md).

Firefox declares the data needed for the user-triggered capture flow through its built-in consent system.
“Authentication information” refers only to the random Catch device token stored by the extension, never website passwords, cookies, or login fields. Website activity/content is transmitted only when the user explicitly catches a page, selection, link, image, or screenshot; the extension does not send browsing history or page content in the background.


## Pairing

The extension creates a short-lived pairing request and a local random verifier. Catch receives only the SHA-256 challenge until the verifier-protected exchange. The signed-in user confirms the browser on the normal Catch website. The long-lived `capture:write` device token is returned in the exchange response, never in a URL, and is stored with `storage.local`.

Captures attempted before pairing are queued locally and submitted after connection. Screenshot bytes are not captured before a valid token exists. If the original tab is no longer active when pairing finishes, the text and URL are preserved and the queued capture records why its requested screenshot was omitted.
