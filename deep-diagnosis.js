#!/usr/bin/env node

/**
 * 深度诊断 IOException 的根本原因
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 开始深度诊断 IOException 问题...\n');

// 1. 检查 expo-updates 是否被隐式安装
function checkExpoUpdatesInstallation() {
  console.log('📦 检查 expo-updates 包安装状态...');
  
  try {
    // 检查 node_modules
    const nodeModulesPath = path.join(__dirname, 'node_modules');
    const expoUpdatesPath = path.join(nodeModulesPath, 'expo-updates');
    
    if (fs.existsSync(expoUpdatesPath)) {
      console.log('❌ 发现 expo-updates 包仍然存在于 node_modules');
      
      // 检查包信息
      const packageJsonPath = path.join(expoUpdatesPath, 'package.json');
      if (fs.existsSync(packageJsonPath)) {
        const packageInfo = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
        console.log(`   版本: ${packageInfo.version}`);
      }
      
      return true;
    } else {
      console.log('✅ expo-updates 包不在 node_modules 中');
      return false;
    }
  } catch (error) {
    console.error('❌ 检查 expo-updates 安装状态失败:', error.message);
    return false;
  }
}

// 2. 检查 Expo SDK 依赖树
function checkExpoDependencyTree() {
  console.log('\n🌳 检查 Expo SDK 依赖树...');
  
  try {
    // 检查哪些包可能隐式依赖 expo-updates
    const suspiciousPackages = [
      'expo',
      '@expo/metro-runtime',
      'expo-modules-core'
    ];
    
    suspiciousPackages.forEach(pkg => {
      const pkgPath = path.join(__dirname, 'node_modules', pkg, 'package.json');
      if (fs.existsSync(pkgPath)) {
        const packageInfo = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        const deps = { ...packageInfo.dependencies, ...packageInfo.peerDependencies };
        
        if (deps['expo-updates']) {
          console.log(`❌ ${pkg} 依赖 expo-updates: ${deps['expo-updates']}`);
        } else {
          console.log(`✅ ${pkg} 不直接依赖 expo-updates`);
        }
      }
    });
  } catch (error) {
    console.error('❌ 检查依赖树失败:', error.message);
  }
}

// 3. 检查 Expo CLI 版本和配置
function checkExpoCLI() {
  console.log('\n🛠️  检查 Expo CLI 配置...');
  
  try {
    const expoVersion = execSync('npx expo --version', { encoding: 'utf8' }).trim();
    console.log(`Expo CLI 版本: ${expoVersion}`);
    
    // 检查 Expo 配置
    const expoConfigPath = path.join(__dirname, 'expo.json');
    if (fs.existsSync(expoConfigPath)) {
      console.log('❌ 发现 expo.json 文件，可能覆盖 app.json 配置');
    } else {
      console.log('✅ 没有 expo.json 文件');
    }
    
  } catch (error) {
    console.error('❌ 检查 Expo CLI 失败:', error.message);
  }
}

// 4. 检查 Metro 缓存
function checkMetroCache() {
  console.log('\n🗂️  检查 Metro 缓存...');
  
  const cachePaths = [
    path.join(__dirname, '.expo'),
    path.join(__dirname, 'node_modules/.cache'),
    path.join(require('os').tmpdir(), 'metro-*'),
    path.join(require('os').homedir(), '.expo')
  ];
  
  cachePaths.forEach(cachePath => {
    if (fs.existsSync(cachePath)) {
      console.log(`❌ 发现缓存目录: ${cachePath}`);
    } else {
      console.log(`✅ 缓存目录不存在: ${cachePath}`);
    }
  });
}

// 5. 检查环境变量
function checkEnvironmentVariables() {
  console.log('\n🌍 检查环境变量...');
  
  const relevantEnvVars = [
    'EXPO_USE_UPDATES',
    'EXPO_UPDATES_ENABLED',
    'EAS_BUILD_PROFILE',
    'EXPO_PUBLIC_USE_UPDATES'
  ];
  
  relevantEnvVars.forEach(envVar => {
    const value = process.env[envVar];
    if (value) {
      console.log(`❌ 发现环境变量 ${envVar}: ${value}`);
    } else {
      console.log(`✅ 环境变量 ${envVar} 未设置`);
    }
  });
}

// 6. 检查 React Native 版本兼容性
function checkRNCompatibility() {
  console.log('\n⚛️  检查 React Native 版本兼容性...');
  
  try {
    const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
    const rnVersion = packageJson.dependencies['react-native'];
    const expoVersion = packageJson.dependencies['expo'];
    
    console.log(`React Native: ${rnVersion}`);
    console.log(`Expo SDK: ${expoVersion}`);
    
    // 检查是否是已知的问题组合
    if (rnVersion === '0.79.5' && expoVersion === '~53.0.0') {
      console.log('⚠️  检测到 RN 0.79.5 + Expo 53 组合，可能存在 Updates 相关问题');
    }
    
  } catch (error) {
    console.error('❌ 检查版本兼容性失败:', error.message);
  }
}

// 7. 生成修复建议
function generateFixRecommendations() {
  console.log('\n💡 生成修复建议...');
  
  const recommendations = [
    '1. 完全卸载并重新安装 Expo CLI',
    '2. 删除 node_modules 和 package-lock.json，重新安装依赖',
    '3. 清除所有 Metro 和 Expo 缓存',
    '4. 降级到 Expo SDK 52 或升级到更新版本',
    '5. 使用 expo-dev-client 替代 Expo Go',
    '6. 创建新的 Expo 项目并迁移代码'
  ];
  
  recommendations.forEach(rec => {
    console.log(`   ${rec}`);
  });
}

// 主诊断流程
function main() {
  console.log('🚨 IOException 深度诊断报告');
  console.log('=' .repeat(50));
  
  const hasExpoUpdates = checkExpoUpdatesInstallation();
  checkExpoDependencyTree();
  checkExpoCLI();
  checkMetroCache();
  checkEnvironmentVariables();
  checkRNCompatibility();
  
  console.log('\n' + '='.repeat(50));
  console.log('📊 诊断总结:');
  console.log('='.repeat(50));
  
  if (hasExpoUpdates) {
    console.log('🔴 关键发现: expo-updates 包仍然存在');
    console.log('   这解释了为什么 IOException 仍然出现');
    console.log('   即使在 app.json 中禁用，包本身仍会尝试初始化');
  }
  
  generateFixRecommendations();
  
  console.log('\n📄 详细报告已生成，请查看上述输出');
}

if (require.main === module) {
  main();
}

module.exports = { 
  checkExpoUpdatesInstallation,
  checkExpoDependencyTree,
  checkExpoCLI,
  checkMetroCache,
  checkEnvironmentVariables,
  checkRNCompatibility
};
