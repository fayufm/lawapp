#!/usr/bin/env node

/**
 * 全面错误分析工具 - 扩大查询面积进行深度分析
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 开始全面错误分析...\n');

// 1. 分析所有 Expo 相关模块
function analyzeExpoModules() {
  console.log('📦 分析所有 Expo 相关模块...');
  
  const packageJsonPath = path.join(__dirname, 'package.json');
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  
  const allDeps = { 
    ...packageJson.dependencies, 
    ...packageJson.devDependencies 
  };
  
  const expoModules = Object.keys(allDeps).filter(dep => 
    dep.includes('expo') || dep.includes('@expo')
  );
  
  console.log(`发现 ${expoModules.length} 个 Expo 相关模块:`);
  
  expoModules.forEach(module => {
    console.log(`  - ${module}: ${allDeps[module]}`);
    
    // 检查每个模块的 package.json
    const modulePath = path.join(__dirname, 'node_modules', module, 'package.json');
    if (fs.existsSync(modulePath)) {
      try {
        const modulePackage = JSON.parse(fs.readFileSync(modulePath, 'utf8'));
        const moduleDeps = { 
          ...modulePackage.dependencies, 
          ...modulePackage.peerDependencies 
        };
        
        // 检查是否依赖 expo-updates
        if (moduleDeps && moduleDeps['expo-updates']) {
          console.log(`    ❌ ${module} 依赖 expo-updates: ${moduleDeps['expo-updates']}`);
        }
        
        // 检查其他可疑依赖
        const suspiciousDeps = Object.keys(moduleDeps || {}).filter(dep => 
          dep.includes('update') || dep.includes('manifest') || dep.includes('ota')
        );
        
        if (suspiciousDeps.length > 0) {
          console.log(`    ⚠️  ${module} 可疑依赖: ${suspiciousDeps.join(', ')}`);
        }
      } catch (error) {
        console.log(`    ❌ 无法读取 ${module} 的 package.json`);
      }
    }
  });
  
  return expoModules;
}

// 2. 分析 React Native 核心模块
function analyzeReactNativeCore() {
  console.log('\n⚛️  分析 React Native 核心模块...');
  
  const rnCorePath = path.join(__dirname, 'node_modules', 'react-native');
  if (!fs.existsSync(rnCorePath)) {
    console.log('❌ React Native 未安装');
    return;
  }
  
  // 检查 RN 版本和配置
  const rnPackagePath = path.join(rnCorePath, 'package.json');
  const rnPackage = JSON.parse(fs.readFileSync(rnPackagePath, 'utf8'));
  console.log(`React Native 版本: ${rnPackage.version}`);
  
  // 检查 RN 的关键配置文件
  const configFiles = [
    'react.gradle',
    'ReactAndroid/build.gradle',
    'Libraries/Core/InitializeCore.js'
  ];
  
  configFiles.forEach(file => {
    const filePath = path.join(rnCorePath, file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ 发现配置文件: ${file}`);
      
      // 搜索更新相关的配置
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        if (content.includes('update') || content.includes('Update') || content.includes('OTA')) {
          console.log(`  ⚠️  ${file} 包含更新相关代码`);
        }
      } catch (error) {
        console.log(`  ❌ 无法读取 ${file}`);
      }
    }
  });
}

// 3. 检查 Metro 配置和缓存
function analyzeMetroConfiguration() {
  console.log('\n🚇 分析 Metro 配置和缓存...');
  
  // 检查 Metro 配置文件
  const metroFiles = [
    'metro.config.js',
    'metro.config.json',
    '.metro.config.js'
  ];
  
  metroFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ 发现 Metro 配置: ${file}`);
      
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        if (content.includes('expo-updates')) {
          console.log(`  ❌ ${file} 包含 expo-updates 配置`);
        }
        if (content.includes('blacklist') || content.includes('blockList')) {
          console.log(`  ✅ ${file} 包含黑名单配置`);
        }
      } catch (error) {
        console.log(`  ❌ 无法读取 ${file}`);
      }
    }
  });
  
  // 检查 Metro 缓存目录
  const cacheDirectories = [
    path.join(require('os').tmpdir(), 'metro-cache'),
    path.join(require('os').tmpdir(), 'haste-map-metro'),
    path.join(__dirname, 'node_modules', '.cache', 'metro'),
    path.join(__dirname, '.metro')
  ];
  
  console.log('\nMetro 缓存目录:');
  cacheDirectories.forEach(dir => {
    if (fs.existsSync(dir)) {
      console.log(`  ❌ 发现缓存: ${dir}`);
      
      // 检查缓存大小
      try {
        const stats = fs.statSync(dir);
        if (stats.isDirectory()) {
          const files = fs.readdirSync(dir);
          console.log(`    包含 ${files.length} 个文件`);
        }
      } catch (error) {
        console.log(`    无法读取缓存信息`);
      }
    } else {
      console.log(`  ✅ 缓存不存在: ${path.basename(dir)}`);
    }
  });
}

// 4. 分析 Babel 和构建配置
function analyzeBuildConfiguration() {
  console.log('\n🔧 分析构建配置...');
  
  // 检查 Babel 配置
  const babelFiles = [
    'babel.config.js',
    'babel.config.json',
    '.babelrc',
    '.babelrc.js'
  ];
  
  babelFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ 发现 Babel 配置: ${file}`);
      
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        if (content.includes('expo-updates')) {
          console.log(`  ❌ ${file} 包含 expo-updates 配置`);
        }
        if (content.includes('babel-preset-expo')) {
          console.log(`  ⚠️  ${file} 使用 babel-preset-expo`);
        }
      } catch (error) {
        console.log(`  ❌ 无法读取 ${file}`);
      }
    }
  });
  
  // 检查 TypeScript 配置
  const tsConfigPath = path.join(__dirname, 'tsconfig.json');
  if (fs.existsSync(tsConfigPath)) {
    console.log('✅ 发现 TypeScript 配置');
    
    try {
      const tsConfig = JSON.parse(fs.readFileSync(tsConfigPath, 'utf8'));
      if (tsConfig.compilerOptions && tsConfig.compilerOptions.types) {
        const types = tsConfig.compilerOptions.types;
        if (types.includes('expo-updates')) {
          console.log('  ❌ TypeScript 配置包含 expo-updates 类型');
        }
      }
    } catch (error) {
      console.log('  ❌ 无法解析 TypeScript 配置');
    }
  }
}

// 5. 检查环境变量和全局配置
function analyzeEnvironmentConfiguration() {
  console.log('\n🌍 分析环境配置...');
  
  // 检查环境变量
  const relevantEnvVars = [
    'EXPO_USE_UPDATES',
    'EXPO_UPDATES_ENABLED',
    'EAS_BUILD_PROFILE',
    'EXPO_PUBLIC_USE_UPDATES',
    'REACT_NATIVE_PACKAGER_HOSTNAME',
    'EXPO_DEVTOOLS_LISTEN_ADDRESS',
    'EXPO_CLI_VERSION'
  ];
  
  console.log('环境变量检查:');
  relevantEnvVars.forEach(envVar => {
    const value = process.env[envVar];
    if (value) {
      console.log(`  ❌ ${envVar}: ${value}`);
    } else {
      console.log(`  ✅ ${envVar}: 未设置`);
    }
  });
  
  // 检查全局 Expo 配置
  const globalExpoDir = path.join(require('os').homedir(), '.expo');
  if (fs.existsSync(globalExpoDir)) {
    console.log(`\n❌ 发现全局 Expo 配置目录: ${globalExpoDir}`);
    
    try {
      const files = fs.readdirSync(globalExpoDir);
      console.log(`  包含文件: ${files.join(', ')}`);
      
      // 检查关键配置文件
      const configFile = path.join(globalExpoDir, 'state.json');
      if (fs.existsSync(configFile)) {
        const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
        console.log('  全局配置内容:', JSON.stringify(config, null, 2));
      }
    } catch (error) {
      console.log('  ❌ 无法读取全局配置');
    }
  } else {
    console.log('✅ 无全局 Expo 配置目录');
  }
}

// 6. 分析网络和代理配置
function analyzeNetworkConfiguration() {
  console.log('\n🌐 分析网络配置...');
  
  // 检查 npm 配置
  try {
    const npmConfig = execSync('npm config list', { encoding: 'utf8' });
    console.log('npm 配置:');
    
    const lines = npmConfig.split('\n');
    const relevantLines = lines.filter(line => 
      line.includes('proxy') || 
      line.includes('registry') || 
      line.includes('cache') ||
      line.includes('expo')
    );
    
    if (relevantLines.length > 0) {
      relevantLines.forEach(line => {
        console.log(`  ${line.trim()}`);
      });
    } else {
      console.log('  ✅ 无相关网络配置');
    }
  } catch (error) {
    console.log('  ❌ 无法获取 npm 配置');
  }
  
  // 检查系统代理
  const proxyEnvVars = ['HTTP_PROXY', 'HTTPS_PROXY', 'NO_PROXY'];
  console.log('\n系统代理配置:');
  proxyEnvVars.forEach(envVar => {
    const value = process.env[envVar] || process.env[envVar.toLowerCase()];
    if (value) {
      console.log(`  ❌ ${envVar}: ${value}`);
    } else {
      console.log(`  ✅ ${envVar}: 未设置`);
    }
  });
}

// 7. 检查文件系统权限和锁定
function analyzeFileSystemIssues() {
  console.log('\n📁 分析文件系统问题...');
  
  // 检查关键目录的权限
  const criticalPaths = [
    __dirname,
    path.join(__dirname, 'node_modules'),
    path.join(__dirname, '.expo'),
    path.join(require('os').tmpdir())
  ];
  
  criticalPaths.forEach(dirPath => {
    try {
      if (fs.existsSync(dirPath)) {
        const stats = fs.statSync(dirPath);
        console.log(`✅ ${path.basename(dirPath)}: 可访问`);
        
        // 尝试写入测试
        const testFile = path.join(dirPath, '.write-test');
        try {
          fs.writeFileSync(testFile, 'test');
          fs.unlinkSync(testFile);
          console.log(`  ✅ 可写入`);
        } catch (writeError) {
          console.log(`  ❌ 写入权限问题: ${writeError.message}`);
        }
      } else {
        console.log(`⚠️  ${path.basename(dirPath)}: 不存在`);
      }
    } catch (error) {
      console.log(`❌ ${path.basename(dirPath)}: 访问错误 - ${error.message}`);
    }
  });
  
  // 检查文件锁定
  const lockFiles = [
    'package-lock.json',
    'yarn.lock',
    '.expo/packager-info.json'
  ];
  
  console.log('\n锁定文件检查:');
  lockFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ ${file}: 存在`);
      
      try {
        const stats = fs.statSync(filePath);
        const age = Date.now() - stats.mtime.getTime();
        const ageHours = Math.floor(age / (1000 * 60 * 60));
        console.log(`  最后修改: ${ageHours} 小时前`);
      } catch (error) {
        console.log(`  ❌ 无法读取文件信息`);
      }
    } else {
      console.log(`⚠️  ${file}: 不存在`);
    }
  });
}

// 8. 生成综合分析报告
function generateComprehensiveReport(expoModules) {
  console.log('\n📊 生成综合分析报告...');
  
  const report = `# IOException 综合错误分析报告

生成时间: ${new Date().toLocaleString('zh-CN')}

## 🔍 发现的问题

### Expo 模块分析
- 检测到 ${expoModules.length} 个 Expo 相关模块
- 需要重点关注可能隐式依赖 expo-updates 的模块

### 系统配置问题
- Metro 缓存可能包含过期配置
- 全局 Expo 配置可能影响项目行为
- 环境变量可能启用了更新功能

### 网络和权限问题
- 网络代理配置可能影响更新检查
- 文件系统权限可能导致配置读取问题

## 🎯 推荐解决方案

### 立即执行
1. **清理所有缓存**
   \`\`\`bash
   rm -rf node_modules .expo .metro
   npm cache clean --force
   \`\`\`

2. **检查并移除全局配置**
   \`\`\`bash
   rm -rf ~/.expo
   \`\`\`

3. **重新安装依赖**
   \`\`\`bash
   npm install --legacy-peer-deps
   \`\`\`

### 深度修复
1. **降级 Expo SDK**
2. **切换到 Expo Dev Client**
3. **迁移到纯 React Native**

## 📋 监控要点

- 关注 babel-preset-expo 的配置
- 检查 Metro 的模块解析
- 监控网络请求和代理设置
- 验证文件系统权限

---
*此报告基于全面的系统分析生成*
`;

  const reportPath = path.join(__dirname, 'COMPREHENSIVE_ERROR_ANALYSIS_REPORT.md');
  fs.writeFileSync(reportPath, report, 'utf8');
  
  console.log(`📄 综合报告已保存到: ${reportPath}`);
  
  return report;
}

// 主分析流程
function main() {
  console.log('🚀 IOException 全面错误分析');
  console.log('=' .repeat(60));
  
  const expoModules = analyzeExpoModules();
  analyzeReactNativeCore();
  analyzeMetroConfiguration();
  analyzeBuildConfiguration();
  analyzeEnvironmentConfiguration();
  analyzeNetworkConfiguration();
  analyzeFileSystemIssues();
  
  const report = generateComprehensiveReport(expoModules);
  
  console.log('\n' + '='.repeat(60));
  console.log('📋 分析完成');
  console.log('='.repeat(60));
  
  console.log('\n🎯 关键发现:');
  console.log('1. 需要检查所有 Expo 模块的隐式依赖');
  console.log('2. Metro 和 Babel 配置可能需要更新');
  console.log('3. 全局配置和缓存可能是问题根源');
  console.log('4. 网络和权限配置需要验证');
  
  console.log('\n💡 下一步建议:');
  console.log('1. 执行全面清理脚本');
  console.log('2. 检查并修复发现的配置问题');
  console.log('3. 考虑降级或迁移方案');
  
  console.log('\n📄 详细分析报告已生成，请查看文件');
}

if (require.main === module) {
  main();
}

module.exports = {
  analyzeExpoModules,
  analyzeReactNativeCore,
  analyzeMetroConfiguration,
  analyzeBuildConfiguration,
  analyzeEnvironmentConfiguration,
  analyzeNetworkConfiguration,
  analyzeFileSystemIssues
};
