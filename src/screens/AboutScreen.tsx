import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProps } from '../types';
import { COLORS, FONT_SIZES, SPACING } from '../constants';
import { useTheme } from '../contexts/ThemeContext';

export default function AboutScreen({ navigation }: NavigationProps<'About'>) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const handleOpenWebsite = () => {
    Linking.openURL('https://www.xieshuoxing.vip');
  };

  const handleOpenPrivacyPolicy = () => {
    Linking.openURL('https://www.lawapp.com/privacy');
  };

  const handleOpenTerms = () => {
    Linking.openURL('https://www.lawapp.com/terms');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>关于我们</Text>
      </View>

      <View style={styles.logoOverlay}>
        <Image 
          source={require('../../assets/51.png')} 
          style={styles.overlayLogoImage}
          resizeMode="contain"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>应用介绍</Text>
        <Text style={styles.description}>
          法咨是一款专业的法律服务平台，致力于为用户提供便捷、高效的法咨服务。
          我们汇聚了众多专业律师，覆盖各个法律领域，为您提供专业的法律建议和解决方案。
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>核心功能</Text>
        
        <View style={styles.featureItem}>
          <Ionicons name="search-outline" size={20} color={colors.primary} />
          <Text style={styles.featureText}>智能律师匹配</Text>
        </View>
        
        <View style={styles.featureItem}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.primary} />
          <Text style={styles.featureText}>在线实时咨询</Text>
        </View>
        
        <View style={styles.featureItem}>
          <Ionicons name="document-text-outline" size={20} color={colors.primary} />
          <Text style={styles.featureText}>案件管理跟踪</Text>
        </View>
        
        <View style={styles.featureItem}>
          <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
          <Text style={styles.featureText}>隐私安全保护</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>联系我们</Text>
        
        <TouchableOpacity style={styles.contactItem} onPress={handleOpenWebsite}>
          <Ionicons name="globe-outline" size={20} color={colors.text.secondary} />
          <Text style={styles.contactText}>www.xieshuoxing.vip</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.contactItem}
          onPress={() => Linking.openURL('mailto:342602677@qq.com')}
        >
          <Ionicons name="mail-outline" size={20} color={colors.text.secondary} />
          <Text style={styles.contactText}>342602677@qq.com</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.contactItem}
          onPress={() => Linking.openURL('mailto:3433725831@qq.com')}
        >
          <Ionicons name="mail-outline" size={20} color={colors.text.secondary} />
          <Text style={styles.contactText}>3433725831@qq.com</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.contactItem}
          onPress={() => Linking.openURL('mailto:xiesuoxing@gmail.com')}
        >
          <Ionicons name="mail-outline" size={20} color={colors.text.secondary} />
          <Text style={styles.contactText}>xiesuoxing@gmail.com</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.contactItem}
          onPress={() => Linking.openURL('tel:110')}
        >
          <Ionicons name="call-outline" size={20} color={colors.text.secondary} />
          <Text style={styles.contactText}>110</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>法律条款</Text>
        
        <TouchableOpacity style={styles.legalItem} onPress={handleOpenPrivacyPolicy}>
          <Text style={styles.legalText}>隐私政策</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.legalItem} onPress={handleOpenTerms}>
          <Text style={styles.legalText}>用户协议</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>开发团队</Text>
        <Text style={styles.teamDescription}>
          我们是一支专注于法律科技的团队，致力于用技术创新改善法律服务体验。
          团队成员来自法律、技术、设计等多个领域，共同为用户打造更好的法律服务平台。
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.copyright}>
          © 2024 法咨. 保留所有权利.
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
  section: {
    backgroundColor: colors.background.primary,
    padding: SPACING.lg,
  },
  logoOverlay: {
    position: 'absolute',
    top: 60,
    right: -100,
    width: 360,
    height: 360,
    zIndex: 1,
    opacity: 0.07,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: SPACING.md,
  },
  description: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    lineHeight: 22,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  featureText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    marginLeft: SPACING.md,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
  },
  contactText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    marginLeft: SPACING.md,
    flex: 1,
  },
  legalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
  },
  legalText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    flex: 1,
  },
  teamDescription: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    lineHeight: 22,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  copyright: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  overlayLogoImage: {
    width: 360,
    height: 360,
  },
});
