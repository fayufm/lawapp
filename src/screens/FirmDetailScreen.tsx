import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProps } from '../types/navigation';
import { COLORS, FONT_SIZES, SPACING } from '../constants';
import { useTheme } from '../contexts/ThemeContext';
import { openLocationWithAppSelector } from '../utils/mapUtils';

export default function FirmDetailScreen({ route, navigation }: NavigationProps<'FirmDetail'>) {
  const { firmName, firmDescription, firmAddress, firmCertification, lawyerName, firmLogo } = route.params;
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const handleOpenMap = () => {
    const query = `${firmName} ${firmAddress}`;
    openLocationWithAppSelector(query);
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
        <Text style={styles.headerTitle}>事务所详情</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.firmHeader}>
          <View style={styles.firmIcon}>
            {firmLogo ? (
              <Image 
                source={{ uri: firmLogo }} 
                style={styles.firmLogoImage}
                resizeMode="contain"
              />
            ) : (
              <Ionicons name="business-outline" size={32} color={colors.primary} />
            )}
          </View>
          <Text style={styles.firmName}>{firmName}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>事务所介绍</Text>
        <Text style={styles.description}>{firmDescription}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>办公地址</Text>
        <TouchableOpacity style={styles.addressContainer} onPress={handleOpenMap}>
          <View style={styles.addressRow}>
            <Ionicons name="location-outline" size={20} color={colors.text.secondary} />
            <Text style={styles.address}>{firmAddress}</Text>
          </View>
          <View style={styles.mapButton}>
            <Text style={styles.mapButtonText}>查看地图</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.primary} />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>律师资质证明</Text>
        <View style={styles.certificationContainer}>
          <View style={styles.certificationHeader}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.success} />
            <Text style={styles.certificationTitle}>执业资质认证</Text>
          </View>
          <Text style={styles.certificationText}>{firmCertification}</Text>
          <Text style={styles.lawyerInfo}>认证律师：{lawyerName}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>联系方式</Text>
        <View style={styles.contactContainer}>
          <View style={styles.contactItem}>
            <Ionicons name="call-outline" size={20} color={colors.text.secondary} />
            <Text style={styles.contactText}>咨询热线：400-888-8888</Text>
          </View>
          <View style={styles.contactItem}>
            <Ionicons name="mail-outline" size={20} color={colors.text.secondary} />
            <Text style={styles.contactText}>邮箱：info@lawfirm.com</Text>
          </View>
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
  section: {
    backgroundColor: colors.background.primary,
    padding: SPACING.lg,
  },
  firmHeader: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  firmIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  firmName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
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
    lineHeight: 24,
  },
  addressContainer: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: SPACING.md,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  address: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    marginLeft: SPACING.sm,
    flex: 1,
    lineHeight: 22,
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  mapButtonText: {
    fontSize: FONT_SIZES.sm,
    color: colors.primary,
    marginRight: SPACING.xs,
  },
  certificationContainer: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: SPACING.md,
  },
  certificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  certificationTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginLeft: SPACING.sm,
  },
  certificationText: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.primary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  lawyerInfo: {
    fontSize: FONT_SIZES.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  contactContainer: {
    gap: SPACING.md,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactText: {
    fontSize: FONT_SIZES.md,
    color: colors.text.primary,
    marginLeft: SPACING.sm,
  },
  firmLogoImage: {
    width: 60,
    height: 60,
  },
});
