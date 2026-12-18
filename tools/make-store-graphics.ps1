# make-store-graphics.ps1 — draws the Google Play feature graphic (1024 x 500) and the
# Play Store icon (512 x 512, full square; Google rounds the corners itself).
#   powershell -ExecutionPolicy Bypass -File tools\make-store-graphics.ps1
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'store-assets'
New-Item -ItemType Directory -Force $out | Out-Null

$blue = [System.Drawing.Color]::FromArgb(255, 11, 92, 173)
$white = [System.Drawing.Color]::White
$paleBlue = [System.Drawing.Color]::FromArgb(255, 210, 226, 244)

# ---- Feature graphic ----
$w = 1024; $h = 500
$bmp = New-Object System.Drawing.Bitmap $w, $h
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.Clear($blue)

# White cross on the left
$wb = New-Object System.Drawing.SolidBrush $white
$cx = 190; $cy = 250; $arm = 200; $t = $arm / 3
$g.FillRectangle($wb, [float]($cx - $t/2), [float]($cy - $arm/2), [float]$t, [float]$arm)
$g.FillRectangle($wb, [float]($cx - $arm/2), [float]($cy - $t/2), [float]$arm, [float]$t)

# Name and tagline on the right
$titleFont = New-Object System.Drawing.Font('Segoe UI', 58, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$subFont = New-Object System.Drawing.Font('Segoe UI', 30, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$smallFont = New-Object System.Drawing.Font('Segoe UI', 24, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$dot = ' ' + [char]0x00B7 + ' '   # middle dot, written as a code so Windows PowerShell 5.1 reads it correctly
$pb = New-Object System.Drawing.SolidBrush $paleBlue
$g.DrawString('NijiNephroCalc', $titleFont, $wb, 360, 140)
$g.DrawString(('eGFR' + $dot + 'KDIGO CKD stage' + $dot + 'KFRE'), $subFont, $wb, 364, 230)
$g.DrawString(('Race-free' + $dot + 'Works offline' + $dot + 'No data collected'), $smallFont, $pb, 366, 290)

$bmp.Save((Join-Path $out 'feature-graphic-1024x500.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()

# ---- Play Store icon (same design as the maskable app icon) ----
Copy-Item (Join-Path $root 'icons\icon-maskable-512.png') (Join-Path $out 'play-icon-512.png') -Force
Write-Output "Store graphics written to $out"
