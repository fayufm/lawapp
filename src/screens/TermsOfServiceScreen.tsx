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

export default function TermsOfServiceScreen({ navigation }: NavigationProps<'TermsOfService'>) {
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
        <Text style={styles.title}>法律咨询应用用户服务协议</Text>
        <Text style={styles.updateDate}>最后更新：2025年9月2日</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. 服务条款</Text>
          <Text style={styles.text}>
            欢迎使用法律咨询应用。使用本服务即表示您同意遵守以下条款：
            {'\n'}• 您必须年满18周岁或在监护人同意下使用
            {'\n'}• 提供真实、准确的个人信息
            {'\n'}• 不得滥用或恶意使用服务
            {'\n'}• 遵守相关法律法规
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. 服务内容</Text>
          <Text style={styles.text}>
            本应用提供以下服务：
            {'\n'}• 在线法律咨询服务
            {'\n'}• 律师匹配和推荐
            {'\n'}• 法律知识库和案例分析
            {'\n'}• 法律文书模板下载
            {'\n'}• 社区交流和经验分享
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. 平台服务费及支付条款</Text>
          <Text style={styles.text}>
            平台服务费标准：
             本平台仅收取交易手续费，不参与律师服务定价
            {'\n'}• 交易金额100万元以内：收取0.07%手续费
            {'\n'}• 交易金额100-500万元：收取0.05%手续费
            {'\n'}• 交易金额500万元以上：收取0.02%手续费
            {'\n'}• 律师与客户之间的咨询费用由双方自行协商确定
            {'\n'}• 平台仅提供交易中介服务和技术支持
            {'\n'}• 支付方式：支持微信支付、支付宝、银行转账
            {'\n'}• 手续费在交易完成时自动扣除
            {'\n'}• 退款政策：因平台原因导致的交易失败可申请手续费退还
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. 用户责任</Text>
          <Text style={styles.text}>
            用户承诺：
            {'\n'}• 提供真实、完整的案件信息
            {'\n'}• 不发布违法、虚假信息
            {'\n'}• 尊重律师和其他用户
            {'\n'}• 按时支付服务费用
            {'\n'}• 保护账户安全，不与他人共享
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. 平台责任</Text>
          <Text style={styles.text}>
            平台承诺：
            {'\n'}• 提供稳定的技术服务
            {'\n'}• 保护用户隐私和数据安全
            {'\n'}• 严格审核律师资质
            {'\n'}• 建立投诉处理机制
            {'\n'}• 持续改进服务质量
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. 免责声明</Text>
          <Text style={styles.text}>
            重要免责条款：
            {'\n'}• 本平台仅提供信息中介服务和交易撮合，不直接提供法律服务
            {'\n'}• 平台上的法律信息仅供参考，不构成正式法律意见
            {'\n'}• 具体法律事务需与律师签署正式委托合同
            {'\n'}• 平台作为中介服务商，不对以下情况承担责任：
            {'\n'}  - 律师服务质量问题
            {'\n'}  - 咨询建议的准确性和有效性
            {'\n'}  - 案件处理结果和法律后果
            {'\n'}  - 因网络故障导致的服务中断
            {'\n'}  - 用户因采纳建议而产生的任何损失
            {'\n'}  - 律师与客户之间的纠纷和争议
            {'\n'}• 平台仅对交易撮合服务承担有限责任
            {'\n'}• 紧急法律事务请直接联系110或当地司法机关
            {'\n'}• 平台总责任限额不超过该笔交易的手续费金额
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. 知识产权</Text>
          <Text style={styles.text}>
            知识产权保护：
            {'\n'}• 平台内容受著作权法保护
            {'\n'}• 用户发布的内容授权平台使用
            {'\n'}• 禁止未经授权复制、传播平台内容
            {'\n'}• 尊重律师的专业知识产权
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. 争议解决</Text>
          <Text style={styles.text}>
            争议处理机制：
            {'\n'}• 优先通过协商解决争议
            {'\n'}• 可向平台客服投诉举报
            {'\n'}• 必要时可申请第三方调解
            {'\n'}• 法律争议由北京市朝阳区人民法院管辖
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. 协议修改</Text>
          <Text style={styles.text}>
            本协议可能根据法律法规变化或业务需要进行修改，修改后将在应用内公告，继续使用即视为同意修改后的协议。
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>10. 联系方式</Text>
          <Text style={styles.text}>
            如有疑问或建议，请联系：
            {'\n'}客服热线：400-123-4567（工作日9:00-18:00）
            {'\n'}客服邮箱：service@lawapp.com
            {'\n'}投诉邮箱：complaint@lawapp.com
            {'\n'}公司地址：北京市朝阳区法律服务大厦1001室
            {'\n'}邮政编码：100020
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
