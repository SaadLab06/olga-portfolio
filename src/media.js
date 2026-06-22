// Where the videos/images are served from.
// - Unset (default): relative "_assets/..." — served from this site's own folder.
//   Works on any static host (SFTP, Cloudflare Pages) at a domain root OR a subfolder.
// - Set VITE_MEDIA_BASE to a full URL (e.g. a CDN / Cloudflare R2, ending with "/")
//   to offload media off the web host.
const base = import.meta.env.VITE_MEDIA_BASE
export const MEDIA = base ? base.replace(/\/?$/, '/') : ''

// Replace the %MEDIA% token used in page.html with the resolved base.
export const withMedia = (html) => html.replaceAll('%MEDIA%', MEDIA)
