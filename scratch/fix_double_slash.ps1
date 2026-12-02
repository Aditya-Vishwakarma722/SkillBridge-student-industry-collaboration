# 1. Company_Interface\messages.html
$mPath = "Company_Interface\messages.html"
$mContent = Get-Content $mPath -Raw -Encoding UTF8
$mContent = $mContent.Replace('bg-blue-500/10/70 border border-blue-200', 'bg-indigo-500/15 border border-indigo-500/30')
Set-Content -Path $mPath -Value $mContent -Encoding UTF8

# 2. Student_Interface\Skills_Overview.html
$sPath = "Student_Interface\Skills_Overview.html"
$sContent = Get-Content $sPath -Raw -Encoding UTF8
$sContent = $sContent.Replace('border-2 border-dashed border-white/[0.08] hover:border-blue-400 bg-white/[0.02] hover:bg-blue-500/10/30', 'border border-dashed border-white/[0.12] hover:border-indigo-400/50 bg-white/[0.02] hover:bg-white/[0.04]')
$sContent = $sContent.Replace('border-white/[0.08]/60', 'border-white/[0.08]')
$sContent = $sContent.Replace('hover:text-indigo-400 flex items-center gap-1', 'hover:text-indigo-300 flex items-center gap-1')
Set-Content -Path $sPath -Value $sContent -Encoding UTF8

Write-Host "Fixed double slashes in messages.html and Skills_Overview.html"

