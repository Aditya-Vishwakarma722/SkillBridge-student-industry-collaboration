$files = Get-ChildItem -Recurse -Filter '*.html'
$updated = 0

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
    
    if ($content -match 'theme\.js') {
        continue
    }

    if ($file.Name -eq 'index.html' -and $file.DirectoryName -eq (Get-Location).Path) {
        # Root index.html
        if ($content -match '<link rel="stylesheet" href="css/design-system\.css">') {
            $content = $content -replace '<link rel="stylesheet" href="css/design-system\.css">', "<link rel=`"stylesheet`" href=`"css/design-system.css`">`r`n  <script src=`"js/theme.js`"></script>"
            Set-Content -Path $file.FullName -Value $content -Encoding UTF8
            $updated++
            Write-Host "Updated root: $($file.Name)"
        }
    } else {
        # Subfolder HTML files
        if ($content -match '<link rel="stylesheet" href="\.\./css/design-system\.css">') {
            $content = $content -replace '<link rel="stylesheet" href="\.\./css/design-system\.css">', "<link rel=`"stylesheet`" href=`"../css/design-system.css`">`r`n  <script src=`"../js/theme.js`"></script>"
            Set-Content -Path $file.FullName -Value $content -Encoding UTF8
            $updated++
            Write-Host "Updated subfolder: $($file.FullName.Replace((Get-Location).Path, ''))"
        }
    }
}

Write-Host "Done! Updated $updated files with theme.js."

