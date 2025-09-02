# Expo React Native 环境修复脚本
# 用于修复法律咨询应用的开发环境问题

Write-Host "🔧 开始环境修复..." -ForegroundColor Green

# 1. 检查管理员权限
if (-NOT ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Host "❌ 需要管理员权限运行此脚本" -ForegroundColor Red
    Write-Host "请右键点击PowerShell，选择'以管理员身份运行'" -ForegroundColor Yellow
    exit 1
}

# 2. 设置执行策略
Write-Host "📋 设置PowerShell执行策略..." -ForegroundColor Cyan
try {
    Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
    Write-Host "✅ 执行策略已设置" -ForegroundColor Green
} catch {
    Write-Host "⚠️ 执行策略设置失败: $($_.Exception.Message)" -ForegroundColor Yellow
}

# 3. 检查Node.js安装
Write-Host "🔍 检查Node.js安装..." -ForegroundColor Cyan
$nodeExe = "C:\Program Files\nodejs\node.exe"
if (Test-Path $nodeExe) {
    Write-Host "✅ Node.js已安装" -ForegroundColor Green
    
    # 修复PATH环境变量
    $currentPath = [Environment]::GetEnvironmentVariable("PATH", "Machine")
    $nodePath = "C:\Program Files\nodejs"
    
    if ($currentPath -notlike "*$nodePath*") {
        Write-Host "🔧 添加Node.js到系统PATH..." -ForegroundColor Cyan
        $newPath = $currentPath + ";" + $nodePath
        [Environment]::SetEnvironmentVariable("PATH", $newPath, "Machine")
        $env:PATH = $newPath
        Write-Host "✅ PATH已更新" -ForegroundColor Green
    }
} else {
    Write-Host "❌ Node.js未找到，请先安装Node.js LTS版本" -ForegroundColor Red
    Write-Host "下载地址: https://nodejs.org/" -ForegroundColor Yellow
}

# 4. 检查并设置npm全局目录
Write-Host "📦 配置npm全局目录..." -ForegroundColor Cyan
$npmGlobalPath = "$env:APPDATA\npm"
if (-not (Test-Path $npmGlobalPath)) {
    New-Item -ItemType Directory -Path $npmGlobalPath -Force | Out-Null
}

# 添加npm全局目录到PATH
$currentUserPath = [Environment]::GetEnvironmentVariable("PATH", "User")
if ($currentUserPath -notlike "*$npmGlobalPath*") {
    $newUserPath = $currentUserPath + ";" + $npmGlobalPath
    [Environment]::SetEnvironmentVariable("PATH", $newUserPath, "User")
    $env:PATH += ";" + $npmGlobalPath
    Write-Host "✅ npm全局目录已添加到PATH" -ForegroundColor Green
}

# 5. 设置Android环境变量
Write-Host "📱 配置Android开发环境..." -ForegroundColor Cyan
$androidHome = "$env:LOCALAPPDATA\Android\Sdk"
[Environment]::SetEnvironmentVariable("ANDROID_HOME", $androidHome, "User")
[Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", $androidHome, "User")
$env:ANDROID_HOME = $androidHome
$env:ANDROID_SDK_ROOT = $androidHome

# 添加Android工具到PATH
$androidPaths = @(
    "$androidHome\platform-tools",
    "$androidHome\tools",
    "$androidHome\tools\bin"
)

$userPath = [Environment]::GetEnvironmentVariable("PATH", "User")
foreach ($androidPath in $androidPaths) {
    if ($userPath -notlike "*$androidPath*") {
        $userPath += ";" + $androidPath
    }
}
[Environment]::SetEnvironmentVariable("PATH", $userPath, "User")
Write-Host "✅ Android环境变量已设置" -ForegroundColor Green

# 6. 刷新环境变量
Write-Host "🔄 刷新环境变量..." -ForegroundColor Cyan
$env:PATH = [Environment]::GetEnvironmentVariable("PATH", "Machine") + ";" + [Environment]::GetEnvironmentVariable("PATH", "User")

# 7. 验证安装
Write-Host "🧪 验证环境..." -ForegroundColor Cyan
try {
    $nodeVersion = & node --version 2>$null
    if ($nodeVersion) {
        Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
    } else {
        Write-Host "❌ Node.js验证失败" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Node.js不可用" -ForegroundColor Red
}

try {
    $npmVersion = & npm --version 2>$null
    if ($npmVersion) {
        Write-Host "✅ npm: $npmVersion" -ForegroundColor Green
    } else {
        Write-Host "❌ npm验证失败" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ npm不可用" -ForegroundColor Red
}

# 8. 安装全局工具
Write-Host "🛠️ 安装全局开发工具..." -ForegroundColor Cyan
try {
    Write-Host "安装Expo CLI..." -ForegroundColor Yellow
    & npm install -g @expo/cli@latest 2>$null
    
    Write-Host "安装Yarn..." -ForegroundColor Yellow
    & npm install -g yarn 2>$null
    
    Write-Host "✅ 全局工具安装完成" -ForegroundColor Green
} catch {
    Write-Host "⚠️ 全局工具安装可能有问题" -ForegroundColor Yellow
}

# 9. 项目特定修复
Write-Host "📁 修复项目配置..." -ForegroundColor Cyan
$projectPath = "d:\APP\lawapp"
if (Test-Path $projectPath) {
    Set-Location $projectPath
    
    # 清理缓存
    Write-Host "清理缓存..." -ForegroundColor Yellow
    if (Test-Path "node_modules") {
        Remove-Item "node_modules" -Recurse -Force
    }
    if (Test-Path ".expo") {
        Remove-Item ".expo" -Recurse -Force
    }
    
    # 重新安装依赖
    Write-Host "重新安装依赖..." -ForegroundColor Yellow
    try {
        & yarn install
        Write-Host "✅ 依赖安装完成" -ForegroundColor Green
    } catch {
        Write-Host "⚠️ 依赖安装可能有问题，请手动运行 'yarn install'" -ForegroundColor Yellow
    }
}

Write-Host "`n🎉 环境修复完成！" -ForegroundColor Green
Write-Host "请重启终端或IDE，然后运行以下命令验证:" -ForegroundColor Cyan
Write-Host "  node --version" -ForegroundColor White
Write-Host "  npm --version" -ForegroundColor White
Write-Host "  yarn --version" -ForegroundColor White
Write-Host "  expo --version" -ForegroundColor White
Write-Host "`n如果仍有问题，请查看 ENVIRONMENT_DIAGNOSIS_REPORT.md 获取详细信息" -ForegroundColor Yellow
