# 批量修复组件导入问题的PowerShell脚本

$screenFiles = @(
    "AddCaseScreen.tsx",
    "AdvancedSearchScreen.tsx", 
    "CaseDetailScreen.tsx",
    "CaseTrackingScreen.tsx",
    "ChatDetailScreen.tsx",
    "ChatScreen.tsx",
    "ClientReviewsScreen.tsx",
    "CommunityScreen.tsx",
    "ConsultationDetailScreen.tsx",
    "ConsultationRequestsScreen.tsx",
    "CreateConsultationScreen.tsx",
    "CreatePostScreen.tsx",
    "EditProfileScreen.tsx",
    "FavoriteLawyersScreen.tsx",
    "HelpCenterScreen.tsx",
    "LawyerAnalyticsScreen.tsx",
    "LawyerDetailScreen.tsx",
    "LawyerProfileManagementScreen.tsx",
    "LawyerReviewsScreen.tsx",
    "MyCasesScreen.tsx",
    "NotificationManagementScreen.tsx",
    "OnlineSupportScreen.tsx",
    "PersonalInfoScreen.tsx",
    "PostDetailScreen.tsx",
    "SettingsScreen.tsx"
)

# 组件映射表
$componentMap = @{
    "Button" = "import Button from '../components/common/Button';"
    "Card" = "import Card from '../components/common/Card';"
    "Input" = "import Input from '../components/common/Input';"
    "LoadingSpinner" = "import LoadingSpinner from '../components/common/LoadingSpinner';"
    "EmptyState" = "import EmptyState from '../components/common/EmptyState';"
    "ImagePickerModal" = "import ImagePickerModal from '../components/common/ImagePickerModal';"
    "Toast" = "import Toast from '../components/common/Toast';"
    "FileUpload" = "import FileUpload from '../components/common/FileUpload';"
    "CodeInput" = "import CodeInput from '../components/common/CodeInput';"
    "CollapsibleSection" = "import CollapsibleSection from '../components/common/CollapsibleSection';"
    "LawyerSelectionModal" = "import LawyerSelectionModal from '../components/common/LawyerSelectionModal';"
    "MessageRenderer" = "import MessageRenderer from '../components/common/MessageRenderer';"
    "MessageToolbar" = "import MessageToolbar from '../components/common/MessageToolbar';"
    "PasswordStrengthIndicator" = "import PasswordStrengthIndicator from '../components/common/PasswordStrengthIndicator';"
    "SwipeableCard" = "import SwipeableCard from '../components/common/SwipeableCard';"
}

foreach ($file in $screenFiles) {
    $filePath = "src\screens\$file"
    
    if (Test-Path $filePath) {
        Write-Host "处理文件: $file"
        
        $content = Get-Content $filePath -Raw
        
        # 查找旧的导入行
        $oldImportPattern = "import\s*\{([^}]+)\}\s*from\s*'\.\.\/components\/common';"
        
        if ($content -match $oldImportPattern) {
            $importedComponents = $matches[1] -split ',' | ForEach-Object { $_.Trim() }
            
            # 生成新的导入语句
            $newImports = @()
            foreach ($component in $importedComponents) {
                if ($componentMap.ContainsKey($component)) {
                    $newImports += $componentMap[$component]
                }
            }
            
            if ($newImports.Count -gt 0) {
                $newImportString = $newImports -join "`n"
                $content = $content -replace $oldImportPattern, $newImportString
                
                # 写回文件
                $content | Out-File -FilePath $filePath -Encoding UTF8 -NoNewline
                Write-Host "  ✓ 已更新 $($importedComponents.Count) 个组件导入"
            }
        } else {
            Write-Host "  - 未找到需要修复的导入"
        }
    } else {
        Write-Host "  ⚠ 文件不存在: $filePath"
    }
}

Write-Host "`n修复完成！"
