import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { NavigationProps } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface ManualSection {
  id: string;
  title: string;
  content: string;
  subsections?: ManualSection[];
}

const USER_MANUAL: ManualSection[] = [
  {
    id: '1',
    title: '注册与登录',
    content: '开始使用法咨的第一步',
    subsections: [
      {
        id: '1.1',
        title: '新用户注册',
        content: `1. 下载并打开法咨应用
2. 点击"注册"按钮
3. 选择用户类型（普通用户/律师）
4. 填写手机号码并获取验证码
5. 设置登录密码（8-20位，包含字母和数字）
6. 完善个人基本信息
7. 阅读并同意用户协议和隐私政策
8. 完成注册

注意事项：
• 手机号码将作为您的登录账号
• 密码请妥善保管，建议定期更换
• 律师用户需要额外提供执业证书等资质材料`
      },
      {
        id: '1.2',
        title: '用户登录',
        content: `1. 打开法咨应用
2. 输入注册时的手机号码
3. 输入密码
4. 点击"登录"按钮

其他登录方式：
• 验证码登录：输入手机号后选择"验证码登录"
• 指纹/面容登录：在设置中开启生物识别登录
• 忘记密码：点击"忘记密码"通过手机验证重置`
      }
    ]
  },
  {
    id: '2',
    title: '寻找律师服务',
    content: '如何快速找到合适的法律专家',
    subsections: [
      {
        id: '2.1',
        title: '搜索律师',
        content: `多种方式寻找合适的律师：

1. 关键词搜索：
   • 在搜索框输入律师姓名或专业领域
   • 支持语音搜索功能
   • 智能联想推荐

2. 筛选条件：
   • 专业领域：民事、刑事、商事、行政等
   • 所在地区：选择您方便的地理位置
   • 执业年限：根据经验需求筛选
   • 收费标准：按预算范围筛选
   • 评分等级：查看客户评价

3. 附近律师：
   • 开启位置权限
   • 自动显示周边律师
   • 按距离排序显示`
      },
      {
        id: '2.2',
        title: '查看律师详情',
        content: `了解律师专业信息：

基本信息：
• 姓名、照片、执业证号
• 所在律师事务所
• 执业年限和专业领域
• 学历背景和职业资格

专业能力：
• 成功案例数量
• 客户评价和评分
• 专业认证标识
• 擅长领域详细说明

服务信息：
• 咨询收费标准
• 服务时间安排
• 响应速度评级
• 是否提供免费咨询`
      }
    ]
  },
  {
    id: '3',
    title: '咨询与沟通',
    content: '与律师进行有效的法律咨询',
    subsections: [
      {
        id: '3.1',
        title: '发起咨询',
        content: `开始法律咨询的步骤：

1. 选择咨询方式：
   • 文字咨询：适合简单问题
   • 语音咨询：更直接的交流
   • 视频咨询：面对面沟通
   • 电话咨询：传统便捷方式

2. 预约时间：
   • 查看律师可用时间
   • 选择合适的咨询时段
   • 确认咨询时长
   • 支付咨询费用`
      },
      {
        id: '3.2',
        title: '语音输入功能',
        content: `使用语音搜索和输入：

语音搜索：
• 点击搜索框旁的麦克风图标
• 授权麦克风权限（首次使用）
• 清晰说出您要搜索的内容
• 系统自动转换为文字并搜索

语音输入优势：
• 快速便捷的输入方式
• 支持中文语音识别
• 自动标点和格式化
• 适合长文本输入

使用技巧：
• 在安静环境中使用效果更佳
• 说话清晰，语速适中
• 可以说出标点符号
• 支持重新录制和编辑`
      }
    ]
  }
];

const LAWYER_MANUAL: ManualSection[] = [
  {
    id: 'L1',
    title: '律师入驻',
    content: '成为平台认证律师的完整流程',
    subsections: [
      {
        id: 'L1.1',
        title: '资质审核',
        content: `律师入驻审核要求：

基本条件：
• 具有有效的律师执业证书
• 无不良执业记录
• 所在律师事务所合规经营
• 具备3年以上执业经验（优先）

提交材料：
1. 律师执业证书扫描件
2. 身份证正反面照片
3. 学历学位证书
4. 律师事务所执业许可证
5. 近期免冠照片
6. 专业资格证书（如有）

审核流程：
1. 在线提交申请材料
2. 平台初步审核（1-2工作日）
3. 电话核实身份信息
4. 实地核查（必要时）
5. 审核结果通知
6. 签署入驻协议`
      },
      {
        id: 'L1.2',
        title: '个人档案设置',
        content: `完善律师个人档案：

基本信息：
• 真实姓名和职业照片
• 执业证号和所在律所
• 联系方式和办公地址
• 执业年限和专业领域

专业展示：
• 教育背景详细说明
• 专业资格和认证
• 代表性成功案例
• 专业论文和著作

服务信息：
• 服务时间和方式
• 收费标准和优惠政策
• 服务承诺和保障
• 特色服务介绍`
      }
    ]
  },
  {
    id: 'L2',
    title: '客户服务',
    content: '提供优质的法律服务体验',
    subsections: [
      {
        id: 'L2.1',
        title: '接受咨询',
        content: `高效处理客户咨询：

咨询接收：
• 及时查看咨询通知
• 快速响应客户需求
• 确认咨询时间安排
• 准备相关专业资料

服务准备：
• 了解客户基本情况
• 分析法律问题类型
• 准备相关法条案例
• 设置合适的咨询环境

咨询过程：
• 耐心倾听客户描述
• 准确理解法律问题
• 提供专业法律建议
• 解答客户疑问`
      },
      {
        id: 'L2.2',
        title: '案件代理',
        content: `专业的案件代理服务：

接案评估：
• 评估案件胜诉可能性
• 分析法律风险和难点
• 确定服务范围和费用
• 与客户签署委托协议

案件准备：
• 收集整理案件材料
• 制定诉讼策略方案
• 准备法律文书
• 安排相关程序

案件执行：
• 按时参加庭审活动
• 积极与对方协商
• 及时处理程序事务
• 维护客户合法权益`
      }
    ]
  }
];

export default function UserManualScreen({ navigation }: NavigationProps<'UserManual'>) {
  const { user } = useAuth();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  
  const isLawyer = user?.userType === 'lawyer';
  const manualData = isLawyer ? LAWYER_MANUAL : USER_MANUAL;

  const toggleSection = (id: string) => {
    setExpandedSection(expandedSection === id ? null : id);
  };

  const renderSection = (section: ManualSection, level: number = 0) => (
    <View key={section.id} style={[styles.section, level > 0 && styles.subsection]}>
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => toggleSection(section.id)}
      >
        <Text style={[
          styles.sectionTitle,
          level === 0 ? styles.mainTitle : styles.subTitle
        ]}>
          {section.title}
        </Text>
        <Ionicons 
          name={expandedSection === section.id ? "chevron-up" : "chevron-down"} 
          size={20} 
          color={COLORS.text.secondary} 
        />
      </TouchableOpacity>
      
      {expandedSection === section.id && (
        <View style={styles.sectionContent}>
          <Text style={styles.contentText}>{section.content}</Text>
          {section.subsections?.map(subsection => (
            <View key={subsection.id} style={styles.subsectionContainer}>
              <Text style={styles.subsectionTitle}>{subsection.title}</Text>
              <Text style={styles.subsectionContent}>{subsection.content}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isLawyer ? '律师使用手册' : '用户使用手册'}
        </Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.introSection}>
          <Text style={styles.introTitle}>
            欢迎使用法咨{isLawyer ? '律师版' : ''}
          </Text>
          <Text style={styles.introText}>
            {isLawyer 
              ? '本手册将帮助您快速了解如何在平台上提供专业的法律服务，管理客户关系，并提升业务收入。'
              : '本手册将帮助您快速了解如何使用法咨平台寻找合适的律师，获得专业的法律咨询和服务。'
            }
          </Text>
        </View>

        {manualData.map(section => renderSection(section))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            如果您在使用过程中遇到任何问题，请联系客服获得帮助。
          </Text>
          <Text style={styles.contactInfo}>
            客服电话：400-123-4567
          </Text>
          <Text style={styles.contactInfo}>
            客服邮箱：342602677@qq.com
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  introSection: {
    backgroundColor: COLORS.background.card,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  introTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  introText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    lineHeight: 22,
    textAlign: 'center',
  },
  section: {
    backgroundColor: COLORS.background.card,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  subsection: {
    marginLeft: SPACING.lg,
    marginTop: SPACING.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  sectionTitle: {
    flex: 1,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  mainTitle: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.primary,
  },
  subTitle: {
    fontSize: FONT_SIZES.md,
  },
  sectionContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  contentText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  subsectionContainer: {
    marginTop: SPACING.md,
    paddingLeft: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary + '30',
  },
  subsectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  subsectionContent: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    lineHeight: 20,
  },
  footer: {
    backgroundColor: COLORS.background.card,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border.light,
    alignItems: 'center',
  },
  footerText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  contactInfo: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
});
