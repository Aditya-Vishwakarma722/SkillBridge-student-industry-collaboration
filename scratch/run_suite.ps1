$dir = (Get-Location).Path
$htmlPath = "file:///" + ($dir -replace '\\', '/') + "/scratch/test_suite.html"
$tmpProfile = Join-Path $dir "scratch\edge_profile"
$out = & "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --allow-file-access-from-files --enable-local-file-accesses --disable-web-security "--user-data-dir=$tmpProfile" --dump-dom "$htmlPath"
$outStr = $out | Out-String

if ($outStr -match '<pre>([\s\S]*?)</pre>') {
    Write-Host "TEST RESULTS:"
    Write-Host $matches[1]
} else {
    Write-Host "Raw output length: $($outStr.Length)"
    if ($outStr.Length -gt 0) {
        Write-Host ($outStr.Substring(0, [Math]::Min(500, $outStr.Length)))
    }
}
