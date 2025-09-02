# 手动环境修复脚本 - 简化版
# 由于PowerShell执行受限，使用基本命令修复

Write-Host "🔧 开始手动环境修复..." -ForegroundColor Green

# 1. 手动设置环境变量
Write-Host "📋 设置环境变量..." -ForegroundColor Cyan

# 设置Node.js路径
$nodePath = "C:\Program Files\nodejs"
$currentPath = $env:PATH

if ($currentPath -notlike "*$nodePath*") {
    $env:PATH = $currentPath + ";" + $nodePath
    Write-Host "✅ Node.js路径已添加到PATH" -ForegroundColor Green
}

# 设置npm全局路径
$npmPath = "$env:APPDATA\npm"
if ($env:PATH -notlike "*$npmPath*") {
    $env:PATH = $env:PATH + ";" + $npmPath
    Write-Host "✅ npm全局路径已添加" -ForegroundColor Green
}

# 设置Android环境
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME

Write-Host "✅ 环境变量设置完成" -ForegroundColor Green

# 2. 验证工具
Write-Host "🧪 验证工具可用性..." -ForegroundColor Cyan

try {
    & "$nodePath\node.exe" --version
    Write-Host "✅ Node.js可用" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js不可用" -ForegroundColor Red
}

try {
    & "$nodePath\npm.cmd" --version
    Write-Host "✅ npm可用" -ForegroundColor Green
} catch {
    Write-Host "❌ npm不可用" -ForegroundColor Red
}

Write-Host "🎉 手动修复完成!" -ForegroundColor Green
Write-Host "请在新的终端窗口中测试命令" -ForegroundColor Yellow

# 激进修复 IOException 脚本
Write-Host "开始激进修复 IOException..." -ForegroundColor Red

# 1. 停止所有相关进程
Write-Host "停止所有相关进程..." -ForegroundColor Yellow
Get-Process -Name "expo*" -ErrorAction SilentlyContinue | Stop-Process -Force
Get-Process -Name "node*" -ErrorAction SilentlyContinue | Stop-Process -Force
Get-Process -Name "metro*" -ErrorAction SilentlyContinue | Stop-Process -Force

# 2. 彻底清理所有缓存
Write-Host "彻底清理缓存..." -ForegroundColor Yellow
if (Test-Path ".expo") { Remove-Item ".expo" -Recurse -Force }
if (Test-Path "node_modules") { Remove-Item "node_modules" -Recurse -Force }
if (Test-Path "package-lock.json") { Remove-Item "package-lock.json" -Force }
if (Test-Path ".metro") { Remove-Item ".metro" -Recurse -Force }

# 清理全局缓存
npm cache clean --force
npx expo install --fix

# 3. 修改 package.json 排除 expo-updates
Write-Host "修改 package.json..." -ForegroundColor Yellow
$packageJson = Get-Content "package.json" | ConvertFrom-Json
if (-not $packageJson.resolutions) {
    $packageJson | Add-Member -Type NoteProperty -Name "resolutions" -Value @{}
}
$packageJson.resolutions."expo-updates" = "file:./null-package"

# 添加 overrides 用于 npm
if (-not $packageJson.overrides) {
    $packageJson | Add-Member -Type NoteProperty -Name "overrides" -Value @{}
}
$packageJson.overrides."expo-updates" = "file:./null-package"

$packageJson | ConvertTo-Json -Depth 10 | Set-Content "package.json"

# 4. 创建空的 expo-updates 替代包
Write-Host "创建空的 expo-updates 替代包..." -ForegroundColor Yellow
New-Item -ItemType Directory -Path "null-package" -Force
@'
{
  "name": "expo-updates-null",
  "version": "1.0.0",
  "main": "index.js"
}
'@ | Set-Content "null-package/package.json"

@'
module.exports = {
  checkForUpdateAsync: () => Promise.resolve({ isAvailable: false }),
  fetchUpdateAsync: () => Promise.resolve({ isNew: false }),
  reloadAsync: () => Promise.resolve(),
  isEnabled: false,
  isEmbeddedLaunch: true,
  channel: null,
  updateId: null,
  manifest: {},
  localAssets: {},
  isUsingEmbeddedAssets: true,
};
'@ | Set-Content "null-package/index.js"

# 5. 重新安装
Write-Host "重新安装依赖..." -ForegroundColor Yellow
npm install --legacy-peer-deps

Write-Host "激进修复完成！尝试启动应用..." -ForegroundColor Green
Write-Host "请在新的终端窗口中测试命令" -ForegroundColor Yellow
