// Quick fix script to add window exports to all module classes
// Run this in PowerShell to fix all modules at once

$modules = @(
    @{File="seo-analyzer.js"; Class="SEOAnalyzer"},
    @{File="shorts-optimizer.js"; Class="ShortsOptimizer"},
    @{File="thumbnail-analyzer.js"; Class="ThumbnailAnalyzer"},
    @{File="content-repurposer.js"; Class="ContentRepurposer"},
    @{File="thumbnail-generator.js"; Class="ThumbnailGenerator"},
    @{File="script-generator.js"; Class="ScriptGenerator"},
    @{File="video-stats-overlay.js"; Class="VideoStatsOverlay"},
    @{File="smart-clip-studio.js"; Class="SmartClipStudio"},
    @{File="video-score-cards.js"; Class="VideoScoreCards"}
)

$basePath = "c:\laragon\www\BASE AI\extension-youtube\1.0\scripts\modules"

foreach ($module in $modules) {
    $filePath = Join-Path $basePath $module.File
    $className = $module.Class
    
    if (Test-Path $filePath) {
        $content = Get-Content $filePath -Raw
        
        # Check if already has window export
        if ($content -notmatch "window\.$className") {
            # Replace the export section
            $oldPattern = "// Export`r`nif \(typeof module !== 'undefined' && module\.exports\) \{`r`n    module\.exports = $className;`r`n\}"
            $newExport = "// Make sure class is available globally`r`nwindow.$className = $className;`r`n`r`n// Export for CommonJS if needed`r`nif (typeof module !== 'undefined' && module.exports) {`r`n    module.exports = $className;`r`n}"
            
            $content = $content -replace [regex]::Escape($oldPattern), $newExport
            
            Set-Content -Path $filePath -Value $content -NoNewline
            Write-Host "✅ Fixed: $($module.File)" -ForegroundColor Green
        } else {
            Write-Host "⏭️  Skipped: $($module.File) (already has window export)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "❌ Not found: $($module.File)" -ForegroundColor Red
    }
}

Write-Host "`n🎉 All modules fixed!" -ForegroundColor Cyan
