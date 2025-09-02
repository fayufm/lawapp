/**
 * 自动安装缺失的依赖项
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 开始安装缺失的依赖项...');

// 检查并安装缺失的包
const missingPackages = [
  '@react-native-async-storage/async-storage@2.1.2',
  'expo-notifications@~0.31.4',
  'react-native-reanimated@~3.16.1'
];

try {
  console.log('📦 安装缺失的包...');
  execSync(`npm install ${missingPackages.join(' ')}`, { 
    stdio: 'inherit',
    cwd: __dirname 
  });
  
  console.log('✅ 依赖项安装完成');
  
  // 清理缓存
  console.log('🧹 清理缓存...');
  try {
    execSync('npx expo r -c', { stdio: 'inherit', cwd: __dirname });
  } catch (e) {
    console.log('缓存清理跳过');
  }
  
  console.log('🚀 准备启动应用...');
  console.log('请运行: npx expo start --clear');
  
} catch (error) {
  console.error('❌ 安装失败:', error.message);
  console.log('请手动运行: npm install react-native-reanimated@~3.16.1');
}
