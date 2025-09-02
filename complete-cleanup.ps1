#!/usr/bin/env pwsh
# 彻底清理 Expo Updates 相关问题的脚本

Write-Host "🚀 开始彻底清理 Expo Updates 问题..." -ForegroundColor Green

# 1. 停止所有相关进程
Write-Host "📱 停止相关进程..." -ForegroundColor Yellow
Get-Process -Name "*expo*", "*metro*", "*react-native*", "*node*" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

# 2. 清理所有缓存
Write-Host "🧹 清理缓存..." -ForegroundColor Yellow

# Expo 缓存
if (Test-Path "$env:USERPROFILE\.expo") {
    Remove-Item "$env:USERPROFILE\.expo" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "✅ 已清理 Expo 全局缓存"
}

# Metro 缓存
if (Test-Path ".metro") {
    Remove-Item ".metro" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "✅ 已清理 Metro 缓存"
}

# React Native 缓存
if (Test-Path "$env:TEMP\react-native-*") {
    Remove-Item "$env:TEMP\react-native-*" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "✅ 已清理 React Native 临时文件"
}

# Haste 缓存
if (Test-Path "$env:TEMP\haste-map-*") {
    Remove-Item "$env:TEMP\haste-map-*" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "✅ 已清理 Haste 缓存"
}

# 3. 清理 npm 缓存
Write-Host "📦 清理 npm 缓存..." -ForegroundColor Yellow
npm cache clean --force
Write-Host "✅ 已清理 npm 缓存"

# 4. 删除 node_modules
Write-Host "🗂️ 删除 node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item "node_modules" -Recurse -Force
    Write-Host "✅ 已删除 node_modules"
}

# 5. 删除 package-lock.json
Write-Host "🔒 删除 package-lock.json..." -ForegroundColor Yellow
if (Test-Path "package-lock.json") {
    Remove-Item "package-lock.json" -Force
    Write-Host "✅ 已删除 package-lock.json"
}

# 6. 创建空的 expo-updates 替代包
Write-Host "📦 创建 expo-updates 空替代包..." -ForegroundColor Yellow
if (-not (Test-Path "null-expo-updates")) {
    New-Item -ItemType Directory -Path "null-expo-updates" -Force | Out-Null
    
    # 创建 package.json
    @"
{
  "name": "expo-updates-null",
  "version": "1.0.0",
  "main": "index.js",
  "description": "Empty replacement for expo-updates to prevent IOException"
}
"@ | Out-File -FilePath "null-expo-updates\package.json" -Encoding UTF8
    
    # 创建 index.js
    @"
// 空的 expo-updates 替代模块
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
  isUsingEmbeddedAssets: true
};
"@ | Out-File -FilePath "null-expo-updates\index.js" -Encoding UTF8
    
    Write-Host "✅ 已创建空的 expo-updates 替代包"
}

# 7. 修改 package.json 添加 resolutions
Write-Host "⚙️ 修改 package.json..." -ForegroundColor Yellow
$packageJson = Get-Content "package.json" | ConvertFrom-Json

# 添加 resolutions 和 overrides
if (-not $packageJson.resolutions) {
    $packageJson | Add-Member -Type NoteProperty -Name "resolutions" -Value @{}
}
if (-not $packageJson.overrides) {
    $packageJson | Add-Member -Type NoteProperty -Name "overrides" -Value @{}
}

$packageJson.resolutions."expo-updates" = "file:./null-expo-updates"
$packageJson.overrides."expo-updates" = "file:./null-expo-updates"

$packageJson | ConvertTo-Json -Depth 10 | Out-File "package.json" -Encoding UTF8
Write-Host "✅ 已添加 expo-updates 替代配置"

# 8. 重新安装依赖
Write-Host "📥 重新安装依赖..." -ForegroundColor Yellow
npm install
Write-Host "✅ 依赖安装完成"

# 9. 验证修复
Write-Host "🔍 验证修复结果..." -ForegroundColor Yellow

# 检查是否还有 expo-updates
$hasExpoUpdates = Get-ChildItem -Path "node_modules" -Name "*expo-updates*" -Recurse -ErrorAction SilentlyContinue
if ($hasExpoUpdates) {
    Write-Host "⚠️ 仍然发现 expo-updates 相关文件" -ForegroundColor Red
    $hasExpoUpdates | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
} else {
    Write-Host "✅ 未发现 expo-updates 包" -ForegroundColor Green
}

# 10. 最终清理
Write-Host "🧽 最终清理..." -ForegroundColor Yellow
npm cache clean --force

Write-Host "🎉 清理完成！" -ForegroundColor Green
Write-Host "📋 下一步操作:" -ForegroundColor Cyan
Write-Host "  1. 运行: npx expo start --clear" -ForegroundColor White
Write-Host "  2. 检查是否还有 IOException 错误" -ForegroundColor White
Write-Host "  3. 如果问题仍然存在，考虑降级到 Expo SDK 52" -ForegroundColor White
