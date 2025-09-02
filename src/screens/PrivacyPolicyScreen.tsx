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

export default function PrivacyPolicyScreen({ navigation }: NavigationProps<'PrivacyPolicy'>) {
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
        <Text style={styles.headerTitle}>隐私政策</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>法律咨询应用隐私政策</Text>
        <Text style={styles.updateDate}>最后更新：2025年9月1日</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. 信息收集</Text>
          <Text style={styles.text}>
            我们收集您主动提供的信息，包括但不限于：
            {'\n'}• 注册信息（姓名、电话、邮箱）
            {'\n'}• 咨询内容和案件描述
            {'\n'}• 设备信息和使用数据
            {'\n'}• 位置信息（仅在您授权时）
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. 信息使用</Text>
          <Text style={styles.text}>
            您的信息将用于：
            {'\n'}• 提供法律咨询服务
            {'\n'}• 匹配合适的律师
            {'\n'}• 改善服务质量
            {'\n'}• 发送重要通知
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. 信息保护</Text>
          <Text style={styles.text}>
            我们采用行业标准的安全措施保护您的个人信息，包括数据加密、访问控制和定期安全审计。
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. 信息共享</Text>
          <Text style={styles.text}>
            除以下情况外，我们不会向第三方分享您的个人信息：
            {'\n'}• 获得您的明确同意
            {'\n'}• 法律法规要求
            {'\n'}• 保护用户和公众安全
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. 您的权利</Text>
          <Text style={styles.text}>
            您有权：
            {'\n'}• 查看和更新个人信息
            {'\n'}• 删除账户和数据
            {'\n'}• 撤回授权同意
            {'\n'}• 投诉和举报
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. 平台服务费</Text>
          <Text style={styles.text}>
            本平台仅收取交易手续费，具体标准如下：
            {'\n'}• 交易金额100万元以内：收取0.07%手续费
            {'\n'}• 交易金额100-500万元：收取0.05%手续费
            {'\n'}• 交易金额500万元以上：收取0.02%手续费
            {'\n'}• 律师与客户之间的咨询费用由双方自行协商
            {'\n'}• 平台不参与律师服务定价，仅提供交易中介服务
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. 免责声明</Text>
          <Text style={styles.text}>
            重要声明：
            {'\n'}• 本应用提供的法律信息仅供参考，不构成正式法律建议
            {'\n'}• 具体案件处理需咨询专业律师并签署正式委托协议
            {'\n'}• 平台不对咨询结果的准确性和完整性承担法律责任
            {'\n'}• 用户应根据实际情况谨慎采纳建议
            {'\n'}• 紧急法律事务请直接联系当地司法机关
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. 联系我们</Text>
          <Text style={styles.text}>
            如有隐私相关问题，请联系：
            {'\n'}邮箱：privacy@lawapp.com
            {'\n'}电话：400-123-4567
            {'\n'}地址：北京市朝阳区法律服务大厦
          </Text>
        </View>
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
});
