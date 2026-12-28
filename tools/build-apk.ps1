# Builds the Android APK by hand: aapt2 -> d8 -> apksigner. No Gradle, no Android Studio.
$ErrorActionPreference = 'Stop'
$ROOT  = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$TOOLS = 'C:\Users\dipay\AppData\Local\Claude-3p\scratch-workspaces\538bd02b-e259-4ee1-b8ad-cf2f5ac8adbe\00000000-0000-4000-8000-000000000001\scratch-2026-12-27-eef10b\buildtools'

# Temurin extracts into jdk-17.x.x+y inside jdk17/ — locate the bin dir.
$JDK = "$TOOLS\jdk17"
if (-not (Test-Path "$JDK\bin\java.exe")) {
    $inner = Get-ChildItem $JDK -Directory -ErrorAction SilentlyContinue | Where-Object { Test-Path "$($_.FullName)\bin\java.exe" } | Select-Object -First 1
    if ($inner) { $JDK = $inner.FullName }
}
$SDK     = "$TOOLS\android"
$PLAT    = "$SDK\platforms\android-34"
$BT      = "$SDK\build-tools\34.0.0"
$JAVA    = "$JDK\bin\java.exe"
$JAVAC   = "$JDK\bin\javac.exe"
$KEYTOOL = "$JDK\bin\keytool.exe"
$AAPT2   = "$BT\aapt2.exe"
$D8JAR   = "$BT\lib\d8.jar"
$SIGNJAR = "$BT\lib\apksigner.jar"

function Die($m) { Write-Host "FAIL: $m" -ForegroundColor Red; exit 1 }
foreach ($p in @($JAVA,$JAVAC,$KEYTOOL,$AAPT2,$D8JAR,$SIGNJAR,"$PLAT\android.jar")) {
    if (-not (Test-Path $p)) { Die "missing: $p" }
}

$ANDROID = "$ROOT\android"
$BUILD   = "$ANDROID\build"
$OUT     = "$ROOT\dist\android"
if (Test-Path $BUILD) { Remove-Item -Recurse -Force $BUILD }
New-Item -ItemType Directory -Force "$BUILD\compiled","$BUILD\obj","$BUILD\dex","$OUT" | Out-Null

Write-Host "==> stage assets (web core)"
$ASSETS = "$BUILD\assets\app"
New-Item -ItemType Directory -Force $ASSETS | Out-Null
Copy-Item -Recurse -Force "$ROOT\app\*" $ASSETS
Remove-Item -Force "$ASSETS\icon.svg" -ErrorAction SilentlyContinue
Write-Host ("    files: " + (Get-ChildItem -Recurse $ASSETS -File | Measure-Object).Count)

Write-Host "==> aapt2 compile (res -> compiled.zip)"
Remove-Item -Force "$BUILD\compiled.zip" -ErrorAction SilentlyContinue
& $AAPT2 compile --dir "$ANDROID\res" -o "$BUILD\compiled.zip"
if ($LASTEXITCODE -ne 0 -or -not (Test-Path "$BUILD\compiled.zip")) { Die "aapt2 compile failed" }

Write-Host "==> aapt2 link"
$baseAPK = "$BUILD\base.apk"
& $AAPT2 link --manifest "$ANDROID\AndroidManifest.xml" -I "$PLAT\android.jar" `
    -o $baseAPK --auto-add-overlay `
    --min-sdk-version 21 --target-sdk-version 34 --version-code 1 --version-name "1.0.0" `
    "$BUILD\compiled.zip"
if ($LASTEXITCODE -ne 0 -or -not (Test-Path $baseAPK)) { Die "aapt2 link failed" }

Write-Host "==> javac"
$javaFiles = Get-ChildItem -Recurse "$ANDROID\src" -Filter *.java | ForEach-Object { $_.FullName }
& $JAVAC -encoding UTF-8 -source 11 -target 11 -classpath "$PLAT\android.jar" -d "$BUILD\obj" $javaFiles
if ($LASTEXITCODE -ne 0) { Die "javac failed" }
$classes = Get-ChildItem -Recurse "$BUILD\obj" -Filter *.class | ForEach-Object { '"' + $_.FullName + '"' }
Write-Host ("    classes: " + $classes.Count)

Write-Host "==> d8"
& $JAVA -classpath $D8JAR com.android.tools.r8.D8 --release --lib "$PLAT\android.jar" --min-api 21 --output "$BUILD\dex" $classes
if ($LASTEXITCODE -ne 0) { Die "d8 failed" }
if (-not (Test-Path "$BUILD\dex\classes.dex")) { Die "classes.dex not produced" }

Write-Host "==> assemble"
$finalAPK = "$BUILD\app.unsigned.apk"
Copy-Item -Force $baseAPK $finalAPK
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression
$CL = [System.IO.Compression.CompressionLevel]::Optimal
$zip = [System.IO.Compression.ZipFile]::Open($finalAPK, [System.IO.Compression.ZipArchiveMode]::Update)
try {
    $de = $zip.CreateEntry("classes.dex", $CL)
    $st = $de.Open(); $b = [System.IO.File]::ReadAllBytes("$BUILD\dex\classes.dex"); $st.Write($b,0,$b.Length); $st.Close()
    foreach ($f in Get-ChildItem -Recurse "$BUILD\assets" -File) {
        $rel = "assets/" + ($f.FullName.Substring("$BUILD\assets".Length + 1) -replace '\\','/')
        $e = $zip.CreateEntry($rel, $CL)
        $s = $e.Open(); $bb = [System.IO.File]::ReadAllBytes($f.FullName); $s.Write($bb,0,$bb.Length); $s.Close()
    }
} finally { $zip.Dispose() }
Write-Host ("    assembled: " + [math]::Round((Get-Item $finalAPK).Length/1KB) + " KB")

Write-Host "==> zipalign"
$ZIPALIGN = "$BT\zipalign.exe"
$alignedAPK = "$BUILD\app.aligned.apk"
if (Test-Path $ZIPALIGN) {
    if (Test-Path $alignedAPK) { Remove-Item $alignedAPK -Force }
    & $ZIPALIGN -f -p 4 $finalAPK $alignedAPK
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $alignedAPK)) { Die "zipalign failed" }
    $toSign = $alignedAPK
} else {
    Write-Host "    zipalign.exe not found, signing unaligned"
    $toSign = $finalAPK
}

Write-Host "==> keystore"
$KS = "$TOOLS\debug.keystore"
if (-not (Test-Path $KS)) {
    & $KEYTOOL -genkeypair -keystore $KS -storepass android -keypass android `
        -alias androiddebugkey -dname "CN=Android Debug,O=Android,C=US" -keyalg RSA -keysize 2048 -validity 10950
    if ($LASTEXITCODE -ne 0) { Die "keytool failed" }
}

Write-Host "==> sign"
$APK = "$OUT\StatusWindow.apk"
if (Test-Path $APK) { Remove-Item $APK -Force }
& $JAVA -jar $SIGNJAR sign --ks $KS --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey --out $APK $toSign
if ($LASTEXITCODE -ne 0 -or -not (Test-Path $APK)) { Die "apksigner failed" }
& $JAVA -jar $SIGNJAR verify --print-certs $APK
Write-Host ("APK: " + $APK + "  (" + [math]::Round((Get-Item $APK).Length/1KB) + " KB)")
