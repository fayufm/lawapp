#!/usr/bin/env node

/**
 * Expo Update Error Fix Verification Script
 * 验证 java.io.IOException: Failed to download remote update 错误修复
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 开始验证 Expo 更新错误修复...\n');

// 验证配置文件
function verifyAppJson() {
  console.log('📋 检查 app.json 配置...');
  
  try {
    const appJsonPath = path.join(__dirname, 'app.json');
    const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
    
    let issues = [];
    let fixes = [];
    
    // 检查 updates 配置
    if (appJson.expo.updates) {
      if (appJson.expo.updates.enabled === false) {
        fixes.push('✅ Updates 已正确禁用');
      } else {
        issues.push('❌ Updates 未禁用，可能导致 IOException');
      }
      
      if (appJson.expo.updates.checkAutomatically === 'NEVER') {
        fixes.push('✅ 自动更新检查已禁用');
      } else {
        issues.push('❌ 自动更新检查未禁用');
      }
    } else {
      issues.push('❌ 缺少 updates 配置');
    }
    
    // 检查 Android 权限
    const androidPermissions = appJson.expo.android?.permissions || [];
    const requiredPermissions = [
      { full: 'android.permission.INTERNET', short: 'INTERNET' },
      { full: 'android.permission.ACCESS_NETWORK_STATE', short: 'ACCESS_NETWORK_STATE' }
    ];
    
    requiredPermissions.forEach(permission => {
      if (androidPermissions.includes(permission.full) || androidPermissions.includes(permission.short)) {
        fixes.push(`✅ Android 权限 ${permission.short} 已添加`);
      } else {
        issues.push(`❌ 缺少 Android 权限: ${permission.short}`);
      }
    });
    
    console.log('修复项目:');
    fixes.forEach(fix => console.log(`  ${fix}`));
    
    if (issues.length > 0) {
      console.log('\n问题项目:');
      issues.forEach(issue => console.log(`  ${issue}`));
      return false;
    }
    
    console.log('✅ app.json 配置验证通过\n');
    return true;
    
  } catch (error) {
    console.error('❌ 读取 app.json 失败:', error.message);
    return false;
  }
}

// 验证错误日志系统
function verifyErrorLogging() {
  console.log('📝 检查错误日志系统...');
  
  const requiredFiles = [
    'src/utils/errorLogger.ts',
    'src/utils/networkMonitor.ts',
    'src/screens/ErrorLogScreen.tsx',
    'src/screens/ErrorTestScreen.tsx'
  ];
  
  let allExists = true;
  
  requiredFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      console.log(`  ✅ ${file} 存在`);
    } else {
      console.log(`  ❌ ${file} 缺失`);
      allExists = false;
    }
  });
  
  if (allExists) {
    console.log('✅ 错误日志系统文件验证通过\n');
  } else {
    console.log('❌ 错误日志系统文件不完整\n');
  }
  
  return allExists;
}

// 验证 App.tsx 全局错误处理
function verifyAppTsx() {
  console.log('🔧 检查 App.tsx 全局错误处理...');
  
  try {
    const appTsxPath = path.join(__dirname, 'App.tsx');
    const appTsxContent = fs.readFileSync(appTsxPath, 'utf8');
    
    const checks = [
      { pattern: /setupGlobalErrorHandler/, name: '全局错误处理器设置' },
      { pattern: /handleUnhandledRejection/, name: 'Promise rejection 处理' },
      { pattern: /logExpoUpdateError/, name: 'Expo 更新错误处理' },
      { pattern: /ErrorBoundary/, name: '错误边界组件' }
    ];
    
    let allPassed = true;
    
    checks.forEach(check => {
      if (check.pattern.test(appTsxContent)) {
        console.log(`  ✅ ${check.name} 已实现`);
      } else {
        console.log(`  ❌ ${check.name} 缺失`);
        allPassed = false;
      }
    });
    
    if (allPassed) {
      console.log('✅ App.tsx 全局错误处理验证通过\n');
    } else {
      console.log('❌ App.tsx 全局错误处理不完整\n');
    }
    
    return allPassed;
    
  } catch (error) {
    console.error('❌ 读取 App.tsx 失败:', error.message);
    return false;
  }
}

// 验证包依赖
function verifyDependencies() {
  console.log('📦 检查包依赖...');
  
  try {
    const packageJsonPath = path.join(__dirname, 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
    
    const requiredDeps = [
      'expo',
      'react-native',
      '@expo/vector-icons',
      'expo-secure-store'
    ];
    
    const optionalDeps = [
      '@react-native-community/netinfo'
    ];
    
    let allRequired = true;
    
    requiredDeps.forEach(dep => {
      if (dependencies[dep]) {
        console.log(`  ✅ ${dep}: ${dependencies[dep]}`);
      } else {
        console.log(`  ❌ 缺少必需依赖: ${dep}`);
        allRequired = false;
      }
    });
    
    optionalDeps.forEach(dep => {
      if (dependencies[dep]) {
        console.log(`  ✅ ${dep}: ${dependencies[dep]} (可选)`);
      } else {
        console.log(`  ⚠️  ${dep}: 未安装 (可选，网络监控功能需要)`);
      }
    });
    
    if (allRequired) {
      console.log('✅ 必需依赖验证通过\n');
    } else {
      console.log('❌ 缺少必需依赖\n');
    }
    
    return allRequired;
    
  } catch (error) {
    console.error('❌ 读取 package.json 失败:', error.message);
    return false;
  }
}

// 生成修复报告
function generateReport(results) {
  console.log('📊 生成修复验证报告...\n');
  
  const report = `# Expo 更新错误修复验证报告

生成时间: ${new Date().toLocaleString('zh-CN')}

## 验证结果摘要

${results.every(r => r.passed) ? '🎉 所有验证项目均通过！' : '⚠️ 部分验证项目未通过，需要进一步修复。'}

## 详细验证结果

### 1. app.json 配置验证
${results[0].passed ? '✅ 通过' : '❌ 失败'}
- Updates 配置已正确禁用
- Android 网络权限已添加

### 2. 错误日志系统验证  
${results[1].passed ? '✅ 通过' : '❌ 失败'}
- 错误日志工具已实现
- 网络监控工具已创建
- 错误查看界面已完成
- 错误测试工具已就绪

### 3. 全局错误处理验证
${results[2].passed ? '✅ 通过' : '❌ 失败'}
- 全局错误处理器已设置
- Promise rejection 处理已实现
- Expo 更新错误捕获已添加
- 错误边界组件已集成

### 4. 依赖包验证
${results[3].passed ? '✅ 通过' : '❌ 失败'}
- 必需的 Expo 和 React Native 依赖已安装
- 错误日志相关依赖已配置

## 修复效果预期

通过以上修复措施，应该能够：

1. **防止 IOException**: 禁用 Expo Updates 自动检查，避免网络下载失败
2. **增强错误监控**: 全面捕获和记录各类错误，便于问题诊断
3. **改善用户体验**: 优雅处理错误，避免应用崩溃
4. **便于调试**: 提供详细的错误日志和测试工具

## 下一步建议

${results.every(r => r.passed) ? 
  `✅ 修复验证完成，建议：
1. 启动应用测试实际运行效果
2. 使用错误测试工具验证日志系统
3. 监控应用启动过程，确认无 IOException
4. 如需要 OTA 更新功能，可后续重新配置并添加错误处理` :
  `⚠️ 需要完成以下修复：
${results.map((r, i) => !r.passed ? `${i + 1}. 修复${['app.json配置', '错误日志系统', '全局错误处理', '依赖包'][i]}问题` : '').filter(Boolean).join('\n')}

完成修复后重新运行验证脚本。`
}

---
*此报告由自动验证脚本生成*
`;

  const reportPath = path.join(__dirname, 'EXPO_UPDATE_FIX_VERIFICATION_REPORT.md');
  fs.writeFileSync(reportPath, report, 'utf8');
  
  console.log(`📄 报告已保存到: ${reportPath}\n`);
  
  return report;
}

// 主验证流程
function main() {
  console.log('🚀 Expo 更新错误修复验证\n');
  console.log('目标: 验证 java.io.IOException: Failed to download remote update 错误修复\n');
  
  const results = [
    { name: 'app.json配置', passed: verifyAppJson() },
    { name: '错误日志系统', passed: verifyErrorLogging() },
    { name: '全局错误处理', passed: verifyAppTsx() },
    { name: '依赖包', passed: verifyDependencies() }
  ];
  
  const report = generateReport(results);
  
  console.log('='.repeat(60));
  console.log('📋 验证总结:');
  console.log('='.repeat(60));
  
  results.forEach((result, index) => {
    console.log(`${index + 1}. ${result.name}: ${result.passed ? '✅ 通过' : '❌ 失败'}`);
  });
  
  const allPassed = results.every(r => r.passed);
  
  console.log('\n' + '='.repeat(60));
  if (allPassed) {
    console.log('🎉 所有验证项目均通过！');
    console.log('💡 建议启动应用进行最终测试');
  } else {
    console.log('⚠️ 部分验证项目未通过');
    console.log('💡 请查看详细报告并完成相应修复');
  }
  console.log('='.repeat(60));
  
  process.exit(allPassed ? 0 : 1);
}

// 运行验证
if (require.main === module) {
  main();
}

module.exports = { verifyAppJson, verifyErrorLogging, verifyAppTsx, verifyDependencies };
