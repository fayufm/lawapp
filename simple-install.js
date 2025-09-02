/**
 * 简单的依赖安装脚本
 */

const { execSync } = require('child_process');

console.log('🔧 开始安装缺失的依赖...');

try {
  // 安装基础依赖
  console.log('📦 安装 babel-preset-expo...');
  execSync('npm install babel-preset-expo@~12.0.0', { stdio: 'inherit' });
  
  console.log('📦 安装 react-native-reanimated...');
  execSync('npm install react-native-reanimated@~3.16.1', { stdio: 'inherit' });
  
  console.log('🧹 清理缓存...');
  try {
    execSync('npx expo r -c', { stdio: 'inherit' });
  } catch (e) {
    console.log('缓存清理跳过');
  }
  
  console.log('✅ 安装完成');
  console.log('🚀 现在可以运行: npx expo start --clear --tunnel');
  
} catch (error) {
  console.error('❌ 安装失败:', error.message);
  console.log('请手动运行: npm install');
}
