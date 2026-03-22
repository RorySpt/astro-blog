param(
  [string]$Server = "root@36.137.23.201",
  [string]$Port = "8888",
  [string]$RemoteDir = "/var/www/astro-blog",
  [string]$SiteUrl = "http://36.137.23.201:8888",
  [string]$SshKey = "$HOME\.ssh\id_ed25519"
)

$ErrorActionPreference = "Stop"

Write-Host "Building Astro site for $SiteUrl"
$env:ASTRO_TELEMETRY_DISABLED = "1"
$env:SITE_URL = $SiteUrl
npm run build

Write-Host "Preparing remote directory $RemoteDir on $Server"
ssh -i $SshKey $Server "mkdir -p $RemoteDir"

Write-Host "Uploading dist/* to $Server:$RemoteDir"
scp -i $SshKey -r dist\* "${Server}:${RemoteDir}/"

Write-Host "Fixing remote file permissions"
ssh -i $SshKey $Server "chmod -R a+rX $RemoteDir"

Write-Host "Done. Preview URL: $SiteUrl"
