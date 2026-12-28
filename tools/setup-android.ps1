# Installs Android platform + build-tools using the JDK we downloaded (no Android Studio).
$ErrorActionPreference = 'Continue'
$TOOLS = 'C:\Users\dipay\AppData\Local\Claude-3p\scratch-workspaces\538bd02b-e259-4ee1-b8ad-cf2f5ac8adbe\00000000-0000-4000-8000-000000000001\scratch-2026-12-27-eef10b\buildtools'
$JDK   = "$TOOLS\jdk17"
$SDK   = "$TOOLS\android"
if (-not (Test-Path "$JDK\bin\java.exe")) {
    $inner = Get-ChildItem $JDK -Directory | Where-Object { Test-Path "$($_.FullName)\bin\java.exe" } | Select-Object -First 1
    if ($inner) { $JDK = $inner.FullName } else { Write-Output "JDK not extracted yet"; exit 1 }
}
Write-Output "JDK=$JDK"
& "$JDK\bin\java.exe" -version

$SM = "$SDK\cmdline-tools\latest\lib\sdkmanager-classpath.jar"
if (-not (Test-Path $SM)) { Write-Output "sdkmanager jar missing: $SM"; exit 1 }
$env:JAVA_HOME = $JDK
$env:ANDROID_HOME = $SDK
$env:ANDROID_SDK_ROOT = $SDK

# Accept licenses
Write-Output "== accepting licenses =="
for ($i=0; $i -lt 40; $i++) { "y" } | & "$JDK\bin\java.exe" -Dcom.android.sdkmanager.toolsdir="$SDK\cmdline-tools\latest" -jar "$SM" --licenses --sdk_root=$SDK *> "$TOOLS\licenses.log"
Get-Content "$TOOLS\licenses.log" -Tail 8

Write-Output "== installing platform-tools, platforms;android-34, build-tools;34.0.0 =="
for ($i=0; $i -lt 60; $i++) { "y" } | & "$JDK\bin\java.exe" -jar "$SM" "platform-tools" "platforms;android-34" "build-tools;34.0.0" --sdk_root=$SDK *> "$TOOLS\install.log"
Get-Content "$TOOLS\install.log" -Tail 20
Write-Output "== done =="
Test-Path "$SDK\platforms\android-34\android.jar"
Test-Path "$SDK\build-tools\34.0.0\aapt2.exe"
Test-Path "$SDK\build-tools\34.0.0\lib\d8.jar"
Test-Path "$SDK\build-tools\34.0.0\lib\apksigner.jar"
