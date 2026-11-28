param([switch]$NoOpen)

$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $project

$node = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue |
    Select-Object -First 1 -ExpandProperty Source
if (-not $node) {
    $installedNode = Join-Path $env:ProgramFiles 'nodejs\node.exe'
    if (Test-Path -LiteralPath $installedNode -PathType Leaf) {
        $node = $installedNode
    }
}
if (-not $node) {
    $node = Get-AppxPackage 'OpenAI.CodexPrimaryRuntime*' -ErrorAction SilentlyContinue |
        Sort-Object Version -Descending |
        ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe' } |
        Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } |
        Select-Object -First 1
}
if (-not $node) {
    throw 'Node.js 24+ is required. Install it and reopen VS Code.'
}

$vite = Join-Path $project 'node_modules\vite\bin\vite.js'
if (-not (Test-Path -LiteralPath $vite -PathType Leaf)) {
    throw 'Project dependencies are missing. Run npm ci from the project folder.'
}

$viteArgs = @('--host', '127.0.0.1')
if (-not $NoOpen) {
    $viteArgs += '--open'
}
& $node $vite @viteArgs
exit $LASTEXITCODE
