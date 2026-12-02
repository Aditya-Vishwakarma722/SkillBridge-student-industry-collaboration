$files = Get-ChildItem -Recurse -Filter '*.js'
$results = @()
foreach ($f in $files) {
    $matches = Select-String -Path $f.FullName -Pattern 'text-slate-900|text-slate-800|border-slate-100|border-slate-200|bg-slate-50|text-blue-600|bg-white(?![/\]])'
    if ($matches.Count -gt 0) {
        $results += [PSCustomObject]@{
            File = $f.FullName.Replace((Get-Location).Path, '')
            Count = $matches.Count
        }
    }
}
$results | Format-Table -AutoSize

