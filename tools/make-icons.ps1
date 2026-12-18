# make-icons.ps1 — draws the app icons (a white medical cross on the app's blue).
# This is a one-off helper, not part of the website. Run it again only if the icon design changes:
#   powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1
# Uses Windows' built-in drawing library, so nothing needs installing.

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'icons'
New-Item -ItemType Directory -Force $outDir | Out-Null

$blue = [System.Drawing.Color]::FromArgb(255, 11, 92, 173)   # same as --accent in style.css
$white = [System.Drawing.Color]::White

function New-Icon([int]$size, [string]$name, [bool]$rounded, [double]$crossScale) {
    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::Transparent)

    $brush = New-Object System.Drawing.SolidBrush $blue
    if ($rounded) {
        # Rounded square for normal icons
        $r = [int]($size * 0.2)
        $path = New-Object System.Drawing.Drawing2D.GraphicsPath
        $path.AddArc(0, 0, 2*$r, 2*$r, 180, 90)
        $path.AddArc($size - 2*$r, 0, 2*$r, 2*$r, 270, 90)
        $path.AddArc($size - 2*$r, $size - 2*$r, 2*$r, 2*$r, 0, 90)
        $path.AddArc(0, $size - 2*$r, 2*$r, 2*$r, 90, 90)
        $path.CloseFigure()
        $g.FillPath($brush, $path)
    } else {
        # Full square for "maskable" icons: Android cuts its own shape out of it
        $g.FillRectangle($brush, 0, 0, $size, $size)
    }

    # White cross in the middle. Maskable icons keep it smaller, inside Android's safe zone.
    $arm = $size * $crossScale
    $thick = $arm / 3
    $c = $size / 2
    $wb = New-Object System.Drawing.SolidBrush $white
    $g.FillRectangle($wb, [float]($c - $thick/2), [float]($c - $arm/2), [float]$thick, [float]$arm)
    $g.FillRectangle($wb, [float]($c - $arm/2), [float]($c - $thick/2), [float]$arm, [float]$thick)

    $bmp.Save((Join-Path $outDir $name), [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose()
}

New-Icon 192 'icon-192.png' $true 0.55
New-Icon 512 'icon-512.png' $true 0.55
New-Icon 512 'icon-maskable-512.png' $false 0.40
New-Icon 180 'apple-touch-icon.png' $false 0.50
New-Icon 32  'favicon-32.png' $true 0.6
Write-Output "Icons written to $outDir"
