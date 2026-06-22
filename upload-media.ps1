<#
  upload-media.ps1 — push this app's media to a Cloudflare R2 bucket.

  Prereqs:  npx wrangler login   (one time)
            npx wrangler r2 bucket create <bucket>   (if it doesn't exist)

  Usage:    .\upload-media.ps1 -Bucket olga-media

  Uploads every file in public/_assets to r2://<bucket>/_assets/... with the
  correct Content-Type. Both sites can share ONE bucket (file names are unique
  hashes). After uploading, enable public access on the bucket and set
  VITE_MEDIA_BASE to its public URL (ending with a slash).
#>
param(
  [Parameter(Mandatory = $true)][string]$Bucket,
  [string]$Dir = 'public/_assets',
  [string]$Prefix = '_assets'
)
$ErrorActionPreference = 'Stop'

$types = @{
  '.mp4' = 'video/mp4'; '.webm' = 'video/webm'; '.mov' = 'video/quicktime';
  '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.png' = 'image/png';
  '.webp' = 'image/webp'; '.gif' = 'image/gif'; '.avif' = 'image/avif'
}

$base = (Resolve-Path $Dir).Path
$files = Get-ChildItem -Recurse -File $Dir
Write-Host "Uploading $($files.Count) files to R2 bucket '$Bucket'..." -ForegroundColor Cyan
foreach ($f in $files) {
  $rel = $f.FullName.Substring($base.Length).TrimStart('\', '/').Replace('\', '/')
  $key = "$Prefix/$rel"
  $ct = $types[$f.Extension.ToLower()]
  if (-not $ct) { $ct = 'application/octet-stream' }
  Write-Host "  $key  ($ct)"
  wrangler r2 object put "$Bucket/$key" --file="$($f.FullName)" --content-type="$ct" --remote
}
Write-Host "Done. Enable public access on '$Bucket', then set VITE_MEDIA_BASE to its public URL (ending with /)." -ForegroundColor Green
