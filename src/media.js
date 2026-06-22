// Where the videos/images are served from. Default "/" serves them from this
// app's own /public/_assets folder (used in dev). In production set
// VITE_MEDIA_BASE to your Cloudflare R2 public URL (must end with a slash).
export const MEDIA = (import.meta.env.VITE_MEDIA_BASE || '/').replace(/\/?$/, '/')

// Replace the %MEDIA% token used in page.html with the resolved base.
export const withMedia = (html) => html.replaceAll('%MEDIA%', MEDIA)
