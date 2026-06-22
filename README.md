# Olga Kuczak — Portfolio

Single-page portfolio site (*Olga Kuczak, Twórczyni UGC*) as a **Vite + React**
app, deployed to **Cloudflare Pages** with media on **Cloudflare R2**.

- Markup: `src/page.html` (edit as plain HTML)
- Styles: `src/page.css`
- Behavior (nav-solid-on-scroll, scroll reveal, hover-to-play video): `src/Page.jsx`

## Develop

```bash
npm install
npm run dev      # http://localhost:5173  (media served from public/_assets)
```

## Media on Cloudflare R2

Videos/images are **not** committed. In production they load from `VITE_MEDIA_BASE`.

```bash
npx wrangler login                       # one time
npx wrangler r2 bucket create olga-media # one time (can be shared with the UGC site)
.\upload-media.ps1 -Bucket olga-media    # uploads public/_assets -> r2://olga-media/_assets/...
```

Then enable public access on the bucket (Cloudflare dashboard → R2 → `olga-media`
→ Settings → Public access → r2.dev URL, or connect a custom domain like
`media.olgakuczak.com`). Set `VITE_MEDIA_BASE` to that URL **ending with a slash**:

- locally: copy `.env.example` → `.env`, set `VITE_MEDIA_BASE=...`
- on Cloudflare Pages: Settings → Environment variables → add `VITE_MEDIA_BASE`

## Deploy to a static host via SFTP (e.g. nazwa.pl)

`npm run build` (run locally) produces `dist/` with everything needed to serve:
`index.html`, hashed `assets/`, and the media in `_assets/` (copied from
`public/_assets`). Paths are relative, so it works at a domain root or a subfolder.

1. `npm run build`
2. In your SFTP client (FileZilla), upload **the contents of `dist/`** into this
   site's folder on the server, e.g. `/olgakuczak/`. Use an empty folder — if a
   WordPress `index.php` is present it takes priority over `index.html`; remove it
   or add `.htaccess` with `DirectoryIndex index.html`.

To serve media from a CDN instead of the web host, set `VITE_MEDIA_BASE` before
building (see `.env.example`); then `dist/_assets` isn't needed on the host.

## Deploy to Cloudflare Pages

**Git integration (recommended):** push this repo to GitHub/GitLab, then in the
Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repo:
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variable: `VITE_MEDIA_BASE` = your R2 public URL

Every push then auto-builds and deploys.

**Or direct upload:** `npm run deploy` (runs `wrangler pages deploy dist`).

## Releases

```bash
# edit src/page.html / page.css / Page.jsx
# bump "version" in package.json
git add -A && git commit -m "v1.0.1"
git tag v1.0.1
git push && git push --tags     # triggers Cloudflare auto-deploy
```
