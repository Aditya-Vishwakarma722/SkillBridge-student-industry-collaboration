$files = Get-ChildItem -Recurse -Filter '*.html'

$patterns = @(
    @{ Pattern = '\bborder-slate-200\b'; Replacement = 'border-white/[0.08]' },
    @{ Pattern = '\bborder-slate-100\b'; Replacement = 'border-white/[0.08]' },
    @{ Pattern = '\bborder-slate-300\b'; Replacement = 'border-white/[0.12]' },
    @{ Pattern = '\bborder-gray-200\b'; Replacement = 'border-white/[0.08]' },
    @{ Pattern = '\bborder-gray-100\b'; Replacement = 'border-white/[0.08]' },
    @{ Pattern = '\bborder-gray-300\b'; Replacement = 'border-white/[0.12]' },
    @{ Pattern = '\btext-slate-900\b'; Replacement = 'text-white' },
    @{ Pattern = '\btext-slate-800\b'; Replacement = 'text-slate-100' },
    @{ Pattern = '\btext-slate-700\b'; Replacement = 'text-slate-200' },
    @{ Pattern = '\btext-slate-600\b'; Replacement = 'text-slate-300' },
    @{ Pattern = '\btext-slate-500\b'; Replacement = 'text-slate-400' },
    @{ Pattern = '\btext-gray-900\b'; Replacement = 'text-white' },
    @{ Pattern = '\btext-gray-800\b'; Replacement = 'text-slate-100' },
    @{ Pattern = '\btext-gray-700\b'; Replacement = 'text-slate-200' },
    @{ Pattern = '\btext-gray-600\b'; Replacement = 'text-slate-300' },
    @{ Pattern = '\btext-gray-500\b'; Replacement = 'text-slate-400' },
    @{ Pattern = '\bbg-slate-50/50\b'; Replacement = 'bg-white/[0.02]' },
    @{ Pattern = '\bbg-slate-50\b'; Replacement = 'bg-[#0c1220]/70' },
    @{ Pattern = '\bbg-slate-100\b'; Replacement = 'bg-[#0e1629]' },
    @{ Pattern = '\bbg-gray-50\b'; Replacement = 'bg-[#0c1220]/70' },
    @{ Pattern = '\bbg-gray-100\b'; Replacement = 'bg-[#0e1629]' },
    @{ Pattern = '\bbg-blue-50\b'; Replacement = 'bg-blue-500/10' },
    @{ Pattern = '\bbg-blue-100\b'; Replacement = 'bg-indigo-500/15' },
    @{ Pattern = '\btext-blue-700\b'; Replacement = 'text-indigo-400' },
    @{ Pattern = '\btext-blue-800\b'; Replacement = 'text-indigo-300' },
    @{ Pattern = '\btext-blue-600\b'; Replacement = 'text-indigo-400' },
    @{ Pattern = '\bbg-emerald-50\b'; Replacement = 'bg-emerald-500/10' },
    @{ Pattern = '\btext-emerald-700\b'; Replacement = 'text-emerald-400' },
    @{ Pattern = '\btext-emerald-800\b'; Replacement = 'text-emerald-300' },
    @{ Pattern = '\bbg-amber-50\b'; Replacement = 'bg-amber-500/10' },
    @{ Pattern = '\btext-amber-700\b'; Replacement = 'text-amber-400' },
    @{ Pattern = '\btext-amber-800\b'; Replacement = 'text-amber-300' },
    @{ Pattern = '\bbg-sky-50\b'; Replacement = 'bg-sky-500/10' },
    @{ Pattern = '\btext-sky-700\b'; Replacement = 'text-sky-400' },
    @{ Pattern = '\bbg-purple-50\b'; Replacement = 'bg-purple-500/10' },
    @{ Pattern = '\btext-purple-700\b'; Replacement = 'text-purple-400' },
    @{ Pattern = '\bbg-rose-50\b'; Replacement = 'bg-rose-500/10' },
    @{ Pattern = '\btext-rose-700\b'; Replacement = 'text-rose-400' }
)

$updatedCount = 0
foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
    $original = $content
    
    foreach ($item in $patterns) {
        $content = [System.Text.RegularExpressions.Regex]::Replace($content, $item.Pattern, $item.Replacement)
    }
    
    if ($content -ne $original) {
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8
        $updatedCount++
        Write-Host "Updated: $($file.Name)"
    }
}

Write-Host "Done! Updated $updatedCount HTML files."

