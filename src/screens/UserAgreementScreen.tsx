import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProps } from '../types';
import { FONT_SIZES, SPACING } from '../constants';
import { useTheme } from '../contexts/ThemeContext';

export default function UserAgreementScreen({ navigation }: NavigationProps<'UserAgreement'>) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>用户协议</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>法律咨询应用用户协议</Text>
        <Text style={styles.updateDate}>最后更新：2025年9月1日</Text>

        <View style={styles.warningBox}>
          <Ionicons name="warning" size={24} color={colors.warning} />
          <Text style={styles.warningTitle}>重要提醒</Text>
          <Text style={styles.warningText}>
            请仔细阅读本协议，特别是防诈骗条款。用户需具备基本的风险识别能力，对于因个人判断失误导致的损失，平台不承担责任。
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. 服务说明</Text>
          <Text style={styles.text}>
            本应用为法律咨询信息服务平台，提供：
            {'\n'}• 律师信息展示和匹配服务
            {'\n'}• 在线咨询沟通工具
            {'\n'}• 法律知识和案例分享
            {'\n'}• 咨询记录管理功能
            {'\n\n'}注意：本平台仅提供信息服务，不直接提供法律服务。
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. 用户责任</Text>
          <Text style={styles.text}>
            用户使用本服务时应当：
            {'\n'}• 提供真实、准确的个人信息
            {'\n'}• 遵守法律法规和社会公德
            {'\n'}• 不发布虚假、违法信息
            {'\n'}• 保护个人账户安全
            {'\n'}• 理性判断律师资质和服务质量
          </Text>
        </View>

        <View style={styles.antiScamSection}>
          <Text style={styles.antiScamTitle}>⚠️ 防诈骗重要提醒</Text>
          <Text style={styles.antiScamText}>
            <Text style={styles.bold}>请务必提高警惕，学会识别诈骗行为：</Text>
            {'\n\n'}🚫 <Text style={styles.bold}>绝不要相信以下行为：</Text>
            {'\n'}• 要求提前支付大额费用的"律师"
            {'\n'}• 承诺100%胜诉或包赢的虚假宣传
            {'\n'}• 要求转账到个人账户而非律所账户
            {'\n'}• 声称有"内部关系"可以疏通的欺诈
            {'\n'}• 催促立即决定，不给思考时间的压迫
            {'\n\n'}✅ <Text style={styles.bold}>正确的做法：</Text>
            {'\n'}• 核实律师执业证书和律所资质
            {'\n'}• 签署正式的委托合同
            {'\n'}• 费用支付到律所对公账户
            {'\n'}• 保留所有沟通和支付凭证
            {'\n'}• 理性评估案件胜算，不轻信承诺
            {'\n\n'}<Text style={styles.redText}>重要声明：用户因缺乏基本判断能力而遭受诈骗损失的，平台不承担任何责任。请用户务必提高防范意识，谨慎甄别。</Text>
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. 平台责任</Text>
          <Text style={styles.text}>
            平台承诺：
            {'\n'}• 提供稳定的技术服务
            {'\n'}• 保护用户隐私信息安全
            {'\n'}• 对入驻律师进行基础资质审核
            {'\n'}• 建立投诉举报机制
            {'\n\n'}平台免责：
            {'\n'}• 律师服务质量和结果
            {'\n'}• 用户与律师的纠纷
            {'\n'}• 用户判断失误导致的损失
            {'\n'}• 不可抗力因素造成的服务中断
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. 费用说明</Text>
          <Text style={styles.text}>
            • 平台基础功能免费使用
            {'\n'}• 律师咨询费用由律师自主定价
            {'\n'}• 平台可能收取一定的服务手续费
            {'\n'}• 具体收费标准以页面显示为准
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. 违约处理</Text>
          <Text style={styles.text}>
            用户违反本协议的，平台有权：
            {'\n'}• 警告或限制使用功能
            {'\n'}• 暂停或终止账户
            {'\n'}• 要求承担法律责任
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. 争议解决</Text>
          <Text style={styles.text}>
            因本协议产生的争议，双方应友好协商解决。协商不成的，提交平台所在地人民法院诉讼解决。
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. 联系方式</Text>
          <Text style={styles.text}>
            客服电话：400-123-4567
            {'\n'}客服邮箱：service@lawapp.com
            {'\n'}工作时间：周一至周五 9:00-18:00
          </Text>
        </View>

        <Text style={styles.footer}>
          使用本应用即表示您已阅读并同意本协议的全部条款。
        </Text>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: colors.background.primary,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  content: {
    padding: SPACING.lg,
    backgroundColor: colors.background.primary,
    margin: SPACING.md,
    borderRadius: 8,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  updateDate: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  warningBox: {
    backgroundColor: colors.warning + '10',
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderRadius: 4,
  },
  warningTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.warning,
    marginBottom: SPACING.sm,
    marginTop: SPACING.sm,
  },
  warningText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    lineHeight: 22,
  },
  antiScamSection: {
    backgroundColor: colors.error + '08',
    borderWidth: 2,
    borderColor: colors.error,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderRadius: 8,
  },
  antiScamTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.error,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  antiScamText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    lineHeight: 24,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: SPACING.md,
  },
  text: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    lineHeight: 24,
  },
  bold: {
    fontWeight: 'bold',
  },
  redText: {
    color: colors.error,
    fontWeight: 'bold',
  },
  footer: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: SPACING.xl,
    fontStyle: 'italic',
  },
});
