@echo off
echo ========================================
echo 创建v1.0.1分支并推送到GitHub
echo ========================================

echo.
echo [1/6] 检查当前Git状态...
git status

echo.
echo [2/6] 创建v1.0.1分支...
git checkout -b v1.0.1

echo.
echo [3/6] 添加所有文件...
git add .

echo.
echo [4/6] 提交v1.0.1版本...
git commit -m "v1.0.1: 法律咨询应用稳定版本

功能完善:
- 完整的用户认证系统
- 律师客户双角色支持  
- 实时聊天和咨询功能
- 案件管理和跟踪
- 高级搜索和筛选
- 通知推送系统
- 个人资料管理

技术优化:
- 移除测试模式，集成真实API
- 完善错误处理和日志系统
- 优化本地开发环境配置
- 添加网络连接诊断工具
- TypeScript类型安全保障

开发工具:
- fix-network.bat - 防火墙配置
- debug-expo.bat - Expo诊断
- fix-environment.ps1 - 环境修复"

echo.
echo [5/6] 推送v1.0.1分支到GitHub...
git push -u origin v1.0.1

echo.
echo [6/6] 显示分支信息...
git branch -a

echo.
echo ========================================
echo v1.0.1分支创建完成！
echo 仓库地址: https://github.com/fayufm/lawapp
echo 分支: v1.0.1
echo ========================================
pause
