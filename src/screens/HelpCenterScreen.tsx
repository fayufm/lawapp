import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { NavigationProps } from '../types';
import { useToast } from '../contexts/ToastContext';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const FAQ_DATA: FAQItem[] = [
  // 使用指南
  {
    id: '1',
    question: '如何找到合适的律师？',
    answer: '您可以通过搜索功能，根据专业领域、地区、评分等条件筛选律师。建议查看律师的专业背景、经验年限和客户评价来做出选择。也可以使用"附近律师"功能找到您周边的专业律师。',
    category: '使用指南'
  },
  {
    id: '2',
    question: '如何发布法律咨询需求？',
    answer: '点击首页的"发布需求"按钮，填写咨询标题、详细描述、选择法律类别和紧急程度，设置预算范围。发布后会有专业律师主动联系您。',
    category: '使用指南'
  },
  {
    id: '3',
    question: '如何查看我的咨询记录？',
    answer: '在"我的"页面中点击"我的咨询"，可以查看所有历史咨询记录、进行中的案件以及相关文档。',
    category: '使用指南'
  },
  {
    id: '4',
    question: '如何收藏喜欢的律师？',
    answer: '在律师详情页面点击收藏按钮，收藏的律师会保存在"我的"页面的"收藏的律师"中，方便下次快速联系。',
    category: '使用指南'
  },
  
  // 费用相关
  {
    id: '5',
    question: '咨询费用如何计算？',
    answer: '每位律师的收费标准不同，通常按小时计费或按案件收费。具体费用会在律师详情页面显示，您也可以在咨询前与律师确认收费方式和优惠政策。',
    category: '费用相关'
  },
  {
    id: '6',
    question: '支付方式有哪些？',
    answer: '支持微信支付、支付宝、银行卡等多种支付方式。所有支付都经过加密处理，确保资金安全。',
    category: '费用相关'
  },
  {
    id: '7',
    question: '是否有免费咨询服务？',
    answer: '部分律师提供免费初步咨询服务，通常为15-30分钟。新用户注册还可获得免费咨询券，具体以活动页面为准。',
    category: '费用相关'
  },
  
  // 隐私安全
  {
    id: '8',
    question: '如何保护我的隐私？',
    answer: '我们严格保护用户隐私，所有咨询内容都经过端到端加密处理。律师也受到职业道德约束，有义务为客户保密。平台不会向第三方泄露您的个人信息。',
    category: '隐私安全'
  },
  {
    id: '9',
    question: '聊天记录会被保存吗？',
    answer: '聊天记录会在您的设备本地加密保存，用于查看历史咨询。您可以随时删除聊天记录，我们也提供数据导出功能。',
    category: '隐私安全'
  },
  {
    id: '10',
    question: '如何修改或删除个人信息？',
    answer: '在"个人信息"页面可以修改头像、姓名等基本信息。如需删除账户，请联系客服处理，我们会在7个工作日内完成数据清理。',
    category: '隐私安全'
  },
  
  // 预约管理
  {
    id: '11',
    question: '可以取消已预约的咨询吗？',
    answer: '可以的。请在咨询开始前至少2小时取消预约。具体退款政策请查看用户协议或联系客服。紧急情况下可联系客服协助处理。',
    category: '预约管理'
  },
  {
    id: '12',
    question: '如何重新安排咨询时间？',
    answer: '在"我的咨询"中找到相应预约，点击"重新安排"选择新的时间。需要律师确认后才能生效，建议提前24小时申请。',
    category: '预约管理'
  },
  {
    id: '13',
    question: '律师临时有事怎么办？',
    answer: '如果律师因突发情况无法按时咨询，系统会自动通知您并提供重新安排时间或全额退款的选择。',
    category: '预约管理'
  },
  
  // 律师资质
  {
    id: '14',
    question: '律师资质如何验证？',
    answer: '平台上的律师都经过严格的资质审核，包括执业证书、身份验证、学历认证等。带有认证标识的律师表示已通过平台多重验证。',
    category: '律师资质'
  },
  {
    id: '15',
    question: '如何查看律师的专业领域？',
    answer: '在律师详情页面可以看到律师的专业领域、执业年限、成功案例、客户评价等详细信息。建议选择与您需求匹配的专业律师。',
    category: '律师资质'
  },
  {
    id: '16',
    question: '律师评分是如何计算的？',
    answer: '律师评分基于客户的真实评价，包括专业水平、服务态度、响应速度等多个维度。评分越高表示服务质量越好。',
    category: '律师资质'
  },
  
  // 技术支持
  {
    id: '17',
    question: '应用闪退或卡顿怎么办？',
    answer: '请尝试重启应用或重启手机。如果问题持续，请检查网络连接，或联系技术支持。我们支持iOS 12+和Android 8+系统。',
    category: '技术支持'
  },
  {
    id: '18',
    question: '无法收到消息通知？',
    answer: '请检查手机通知权限设置，确保已允许法咨发送通知。也可以在应用设置中开启消息提醒功能。',
    category: '技术支持'
  },
  {
    id: '19',
    question: '如何更新应用版本？',
    answer: '请前往应用商店搜索"法咨"下载最新版本。我们建议开启自动更新以获得最佳体验和最新功能。',
    category: '技术支持'
  },
  
  // 账户管理
  {
    id: '20',
    question: '忘记密码怎么办？',
    answer: '在登录页面点击"忘记密码"，输入注册手机号或邮箱，按提示重置密码。也可以联系客服协助找回账户。',
    category: '账户管理'
  },
  {
    id: '21',
    question: '如何更换绑定手机号？',
    answer: '在"个人信息"页面点击手机号，验证当前手机号后可以绑定新手机号。为了账户安全，此操作需要短信验证。',
    category: '账户管理'
  },
  {
    id: '22',
    question: '可以同时在多个设备登录吗？',
    answer: '支持同时在手机和平板等设备登录，但为了安全考虑，同类型设备只能保持一个登录状态。',
    category: '账户管理'
  }
];

export default function HelpCenterScreen({ navigation }: NavigationProps<'HelpCenter'>) {
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const handleOnlineSupport = () => {
    navigation.navigate('OnlineSupport');
  };

  const handleContactSupport = () => {
    Alert.alert(
      '联系客服',
      '请选择联系方式',
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '在线客服', 
          onPress: handleOnlineSupport
        },
        { 
          text: '电话客服', 
          onPress: () => {
            Alert.alert(
              '客服电话',
              '400-123-4567\n\n服务时间：9:00-18:00',
              [
                { text: '取消', style: 'cancel' },
                { 
                  text: '拨打', 
                  onPress: () => Linking.openURL('tel:400-123-4567')
                }
              ]
            );
          }
        }
      ]
    );
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackText.trim()) {
      Alert.alert('提示', '请输入反馈内容');
      return;
    }

    try {
      setSubmittingFeedback(true);
      // 模拟提交反馈
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      Alert.alert('感谢反馈', '您的反馈已提交，我们会尽快处理');
      setFeedbackText('');
    } catch (error) {
      Alert.alert('错误', '提交失败，请重试');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const renderFAQItem = (item: FAQItem) => (
    <TouchableOpacity
      key={item.id}
      style={styles.faqItem}
      onPress={() => toggleFAQ(item.id)}
    >
      <View style={styles.faqHeader}>
        <Text style={styles.faqQuestion}>{item.question}</Text>
        <Ionicons 
          name={expandedFAQ === item.id ? "chevron-up" : "chevron-down"} 
          size={20} 
          color={COLORS.text.secondary} 
        />
      </View>
      {expandedFAQ === item.id && (
        <Text style={styles.faqAnswer}>{item.answer}</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>帮助中心</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>快速联系</Text>
        
        <TouchableOpacity style={styles.contactItem} onPress={handleContactSupport}>
          <View style={styles.contactContent}>
            <Ionicons name="headset-outline" size={24} color={COLORS.primary} />
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>联系客服</Text>
              <Text style={styles.contactSubtitle}>在线客服 / 电话支持 (9:00-18:00)</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.text.secondary} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.contactItem}
          onPress={() => Linking.openURL('https://www.xieshuoxing.vip')}
        >
          <View style={styles.contactContent}>
            <Ionicons name="globe-outline" size={24} color={COLORS.primary} />
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>官方网站</Text>
              <Text style={styles.contactSubtitle}>www.xieshuoxing.vip</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.text.secondary} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.contactItem}
          onPress={() => Linking.openURL('mailto:342602677@qq.com')}
        >
          <View style={styles.contactContent}>
            <Ionicons name="mail-outline" size={24} color={COLORS.primary} />
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>邮件支持</Text>
              <Text style={styles.contactSubtitle}>342602677@qq.com</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.text.secondary} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.contactItem}
          onPress={() => Linking.openURL('mailto:xiesuoxing@gmail.com')}
        >
          <View style={styles.contactContent}>
            <Ionicons name="mail-outline" size={24} color={COLORS.primary} />
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>国际邮箱</Text>
              <Text style={styles.contactSubtitle}>xiesuoxing@gmail.com</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.text.secondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>常见问题</Text>
        
        {[...new Set(FAQ_DATA.map(item => item.category))].map(category => (
          <View key={category}>
            <Text style={styles.categoryTitle}>{category}</Text>
            {FAQ_DATA
              .filter(item => item.category === category)
              .map(renderFAQItem)
            }
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>意见反馈</Text>
        <Text style={styles.feedbackDescription}>
          如果您在使用过程中遇到问题或有改进建议，请告诉我们。我们重视每一条反馈，会在24小时内回复您：
        </Text>
        
        <Input
          placeholder="请详细描述您遇到的问题或建议..."
          value={feedbackText}
          onChangeText={setFeedbackText}
          multiline
          numberOfLines={4}
          maxLength={500}
          style={styles.feedbackInput}
        />
        
        <Text style={styles.characterCount}>
          {feedbackText.length}/500
        </Text>
        
        <Button
          title="提交反馈"
          onPress={handleSubmitFeedback}
          loading={submittingFeedback}
          disabled={!feedbackText.trim()}
          style={styles.submitButton}
        />
        
        <Text style={styles.feedbackTip}>
          💡 提示：您也可以直接发送邮件到 342602677@qq.com
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>使用指南</Text>
        
        <TouchableOpacity 
          style={styles.guideItem}
          onPress={() => Linking.openURL('https://www.xieshuoxing.vip/guide')}
        >
          <Ionicons name="book-outline" size={20} color={COLORS.text.secondary} />
          <Text style={styles.guideText}>新手入门指南</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.guideItem}
          onPress={() => Linking.openURL('https://www.xieshuoxing.vip/video')}
        >
          <Ionicons name="play-circle-outline" size={20} color={COLORS.text.secondary} />
          <Text style={styles.guideText}>视频教程</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.guideItem}
          onPress={() => navigation.navigate('UserManual')}
        >
          <Ionicons name="document-text-outline" size={20} color={COLORS.text.secondary} />
          <Text style={styles.guideText}>用户手册</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.guideItem}
          onPress={() => navigation.navigate('PrivacyPolicy')}
        >
          <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.text.secondary} />
          <Text style={styles.guideText}>隐私政策</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.guideItem}
          onPress={() => navigation.navigate('TermsOfService')}
        >
          <Ionicons name="document-outline" size={20} color={COLORS.text.secondary} />
          <Text style={styles.guideText}>用户协议</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.text.secondary} />
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  section: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  contactContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  contactInfo: {
    marginLeft: SPACING.md,
  },
  contactTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  contactSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  categoryTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  faqItem: {
    marginBottom: SPACING.sm,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  faqQuestion: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    flex: 1,
    marginRight: SPACING.md,
  },
  faqAnswer: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    lineHeight: 20,
  },
  feedbackDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginBottom: SPACING.md,
    lineHeight: 18,
  },
  feedbackInput: {
    marginBottom: SPACING.md,
  },
  submitButton: {
    marginTop: SPACING.sm,
  },
  characterCount: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  feedbackTip: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    marginTop: SPACING.md,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  guideItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  guideText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    marginLeft: SPACING.md,
    flex: 1,
  },
});
