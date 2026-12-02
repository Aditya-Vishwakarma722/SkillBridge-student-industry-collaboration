$dir = (Get-Location).Path
$outPath = Join-Path $dir "scratch\portal_before.png"
$htmlPath = "file:///" + ($dir -replace '\\', '/') + "/Student_Interface/Portal-Dashboard.html"
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu "--screenshot=$outPath" --window-size=1280,900 "$htmlPath"
Start-Sleep -Seconds 1
if (Test-Path $outPath) {
    Write-Host "Screenshot saved: " (Get-Item $outPath).Length "bytes"
} else {
    Write-Host "Screenshot failed"
}

