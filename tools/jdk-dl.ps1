$root = 'C:\Users\dipay\AppData\Local\Claude-3p\scratch-workspaces\538bd02b-e259-4ee1-b8ad-cf2f5ac8adbe\00000000-0000-4000-8000-000000000001\scratch-2026-12-27-eef10b\buildtools'
$dst = "$root\msjdk17.zip"
$urls = @(
  'https://aka.ms/download-jdk/microsoft-jdk-17-windows-x64.zip',
  'https://download.microsoft.com/download/e/8/6/e8625fe6-4f55-4a79-9d8d-3e8a96e8a4b3/microsoft-jdk-17.0.13.11-windows-x64.zip'
)
foreach ($u in $urls) {
  Write-Output "== trying $u"
  & curl.exe -L --fail --retry 2 --max-time 900 -o $dst $u
  if ($LASTEXITCODE -eq 0 -and (Test-Path $dst) -and (Get-Item $dst).Length -gt 100000000) {
    Write-Output ("OK size=" + (Get-Item $dst).Length)
    exit 0
  }
  Write-Output ("fail exit=" + $LASTEXITCODE)
}
Write-Output "all mirrors failed"
exit 1
