# 便携版Node.js安装脚本
# 用于快速解决Node.js环境问题

Write-Host "🚀 开始安装便携版Node.js..." -ForegroundColor Green

# 1. 创建node目录
$nodeDir = "d:\APP\lawapp\node"
if (!(Test-Path $nodeDir)) {
    New-Item -ItemType Directory -Path $nodeDir -Force | Out-Null
    Write-Host "✅ 创建node目录: $nodeDir" -ForegroundColor Green
}

# 2. 下载Node.js便携版 (模拟下载，实际需要手动下载)
Write-Host "📥 请手动下载Node.js便携版:" -ForegroundColor Cyan
Write-Host "   1. 访问: https://nodejs.org/en/download/" -ForegroundColor White
Write-Host "   2. 下载 'Windows Binary (.zip)' 版本" -ForegroundColor White
Write-Host "   3. 解压到: $nodeDir" -ForegroundColor White

# 3. 检查是否已解压
$nodeExe = "$nodeDir\node.exe"
if (Test-Path $nodeExe) {
    Write-Host "✅ 检测到Node.js可执行文件" -ForegroundColor Green
    
    # 测试Node.js
    try {
        $version = & $nodeExe --version
        Write-Host "✅ Node.js版本: $version" -ForegroundColor Green
    } catch {
        Write-Host "❌ Node.js测试失败" -ForegroundColor Red
    }
    
    # 测试npm
    $npmCmd = "$nodeDir\npm.cmd"
    if (Test-Path $npmCmd) {
        try {
            $npmVersion = & $npmCmd --version
            Write-Host "✅ npm版本: $npmVersion" -ForegroundColor Green
        } catch {
            Write-Host "❌ npm测试失败" -ForegroundColor Red
        }
    }
} else {
    Write-Host "⏳ 等待Node.js文件解压..." -ForegroundColor Yellow
    Write-Host "解压完成后，请重新运行此脚本进行验证" -ForegroundColor Yellow
}

Write-Host "`n🎯 使用便携版Node.js的命令:" -ForegroundColor Cyan
Write-Host "   .\node\node.exe --version" -ForegroundColor White
Write-Host "   .\node\npm.cmd install" -ForegroundColor White
Write-Host "   .\node\npm.cmd start" -ForegroundColor White
