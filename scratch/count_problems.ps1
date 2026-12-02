$cContent = Get-Content -Path "Assessment_Interface/coding_problems.js" -Raw -Encoding UTF8
$matches = [System.Text.RegularExpressions.Regex]::Matches($cContent, "'([^']+)':\s*\[", [System.Text.RegularExpressions.RegexOptions]::Multiline)

Write-Host "Verifying problem counts per domain in coding_problems.js:"
$totalProblems = 0
for ($i = 0; $i -lt $matches.Count; $i++) {
    $domainName = $matches[$i].Groups[1].Value
    $startIndex = $matches[$i].Index
    $endIndex = if ($i + 1 -lt $matches.Count) { $matches[$i + 1].Index } else { $cContent.Length }
    $section = $cContent.Substring($startIndex, $endIndex - $startIndex)
    
    $probCount = ([System.Text.RegularExpressions.Regex]::Matches($section, 'title:\s*')).Count
    $totalProblems += $probCount
    Write-Host ("  {0,-38} : {1} problems" -f $domainName, $probCount)
}
Write-Host "Total coding problems across all domains: $totalProblems"
