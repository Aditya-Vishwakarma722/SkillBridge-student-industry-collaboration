$files = Get-ChildItem -Recurse -Filter '*.html'
$results = @()
foreach ($file in $files) {
    $matches = Select-String -Path $file.FullName -Pattern '\b(text-slate-900|text-slate-800|text-gray-900|border-slate-200|border-slate-300|bg-blue-50|bg-emerald-50|bg-amber-50|bg-sky-50|text-slate-600|text-slate-700)\b'
    if ($matches.Count -gt 0) {
        $results += [PSCustomObject]@{
            File = $file.FullName.Replace((Get-Location).Path, '')
            Count = $matches.Count
        }
    }
}
$results | Sort-Object -Property Count -Descending | Format-Table -AutoSize
