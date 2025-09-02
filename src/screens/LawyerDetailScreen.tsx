import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LawyerProfile, NavigationProps } from '../types';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { formatPhoneNumber, getStarRating } from '../utils';
import { openLocationWithAppSelector } from '../utils/mapUtils';

export default function LawyerDetailScreen({ route, navigation }: NavigationProps<'LawyerDetail'>) {
  const {
    lawyerId,
    lawyerName,
    lawyerSpecialties,
    lawyerRating,
    lawyerExperience,
    lawyerLocation,
    lawyerBio,
    lawyerVerified
  } = route.params;
  
  // 重构律师对象以保持兼容性
  const lawyer: LawyerProfile = {
    id: lawyerId,
    name: lawyerName,
    specialties: lawyerSpecialties,
    rating: lawyerRating,
    experience: lawyerExperience,
    location: { city: lawyerLocation, district: '', address: '' },
    bio: lawyerBio,
    verified: lawyerVerified,
    phone: '138****8888',
    email: 'lawyer@example.com',
    firm: '专业律师事务所',
    firmDescription: '本事务所成立于2010年，专注于民商事法律服务，拥有资深律师团队，为客户提供专业、高效的法律解决方案。事务所秉承诚信、专业、务实的服务理念，已成功代理各类案件千余起。',
    firmAddress: '北京市朝阳区建国门外大街1号国贸大厦A座15层',
    firmCertification: '律师执业证书编号：11101201910123456，北京市司法局颁发，有效期至2025年12月31日。本人为该事务所合伙人律师，专业从事合同纠纷、公司法务等业务。',
    firmLogo: undefined,
    attachments: [
      {
        id: '1',
        fileName: '专业资质证书.pdf',
        fileType: 'pdf' as const,
        fileUri: 'https://example.com/cert.pdf',
        uploadedAt: new Date('2024-01-15'),
        description: '律师执业证书和专业资质证明'
      },
      {
        id: '2',
        fileName: '成功案例展示.jpg',
        fileType: 'image' as const,
        fileUri: 'https://picsum.photos/400/300?random=1',
        uploadedAt: new Date('2024-02-10'),
        description: '近期成功代理的重要案例截图'
      },
      {
        id: '3',
        fileName: '事务所介绍.pdf',
        fileType: 'pdf' as const,
        fileUri: 'https://example.com/firm-intro.pdf',
        uploadedAt: new Date('2024-01-20'),
        description: '事务所详细介绍和团队介绍'
      }
    ],
    education: '法学硕士',
    userType: 'lawyer' as const,
    licenseNumber: 'L' + lawyerId,
    reviewCount: lawyerExperience * 5,
    hourlyRate: 500,
    availableHours: {},
    createdAt: new Date()
  };
  const [loading, setLoading] = useState(false);

  const handleConsult = async () => {
    setLoading(true);
    try {
      // 模拟创建咨询请求
      await new Promise(resolve => setTimeout(resolve, 1000));
      navigation.navigate('ChatDetail', { 
        chatId: `chat_${lawyerId}_${Date.now()}`,
        chatName: lawyerName,
        lawyerId: lawyerId
      });
    } catch (error) {
      Alert.alert('错误', '创建咨询失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = async () => {
    try {
      const phoneNumber = `tel:${lawyer.phone}`;
      const canOpen = await Linking.canOpenURL(phoneNumber);
      
      if (canOpen) {
        Alert.alert(
          '拨打电话',
          `是否拨打 ${formatPhoneNumber(lawyer.phone)}？`,
          [
            { text: '取消', style: 'cancel' },
            { 
              text: '拨打', 
              onPress: () => Linking.openURL(phoneNumber)
            }
          ]
        );
      } else {
        Alert.alert('错误', '无法拨打电话');
      }
    } catch (error) {
      Alert.alert('错误', '拨打电话失败');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>律师详情</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={COLORS.text.secondary} />
          </View>
          
          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{lawyer.name}</Text>
              {lawyer.verified && (
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
              )}
            </View>
            
            <TouchableOpacity 
              onPress={() => {
                navigation.navigate('FirmDetail', {
                  firmName: lawyer.firm,
                  firmDescription: lawyer.firmDescription,
                  firmAddress: lawyer.firmAddress,
                  firmCertification: lawyer.firmCertification,
                  lawyerName: lawyer.name,
                  firmLogo: lawyer.firmLogo
                });
              }}
            >
              <Text style={styles.firm}>{lawyer.firm}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.locationRow}
              onPress={() => {
                const locationStr = typeof lawyer.location === 'string' 
                  ? lawyer.location 
                  : `${lawyer.location.city} ${lawyer.location.district}`;
                openLocationWithAppSelector(locationStr);
              }}
            >
              <Ionicons name="location-outline" size={14} color={COLORS.text.secondary} />
              <Text style={styles.location}>
                {typeof lawyer.location === 'string' ? lawyer.location : `${lawyer.location.city} · ${lawyer.location.district}`}
              </Text>
              <Ionicons name="chevron-forward" size={12} color={COLORS.text.secondary} style={styles.locationChevron} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.ratingContainer}
              onPress={() => navigation.navigate('LawyerReviews', { 
                lawyerId: lawyer.id, 
                lawyerName: lawyer.name 
              })}
            >
              <Text style={styles.stars}>{getStarRating(lawyer.rating)}</Text>
              <Text style={styles.rating}>{lawyer.rating}</Text>
              <Text style={styles.reviewCount}>({lawyer.reviewCount}条评价)</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.text.secondary} style={styles.ratingChevron} />
            </TouchableOpacity>
            
            <Text style={styles.experience}>{lawyer.experience}年经验</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>专业领域</Text>
        <View style={styles.specialties}>
          {lawyer.specialties.map((specialty, index) => (
            <View key={index} style={styles.specialtyTag}>
              <Text style={styles.specialtyText}>{specialty}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>个人简介</Text>
        <Text style={styles.bio}>{lawyer.bio}</Text>
        
        {/* 查看详细内容按钮 */}
        {lawyer.attachments && lawyer.attachments.length > 0 && (
          <TouchableOpacity 
            style={styles.viewDetailsButton}
            onPress={() => {
              navigation.navigate('LawyerAttachments', {
                lawyerId: lawyer.id,
                lawyerName: lawyer.name,
                attachments: lawyer.attachments || []
              });
            }}
          >
            <Text style={styles.viewDetailsText}>查看详细内容→</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>教育背景</Text>
        <Text style={styles.education}>{lawyer.education}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>收费标准</Text>
        <View style={styles.priceContainer}>
          <Text style={styles.hourlyRate}>¥{lawyer.hourlyRate}</Text>
          <Text style={styles.priceUnit}>/小时</Text>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <Button
          title="电话咨询"
          onPress={handleCall}
          variant="outline"
          style={styles.callButton}
        />
        
        <Button
          title="在线咨询"
          onPress={handleConsult}
          loading={loading}
          style={styles.consultButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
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
  profileCard: {
    backgroundColor: COLORS.background.primary,
    padding: SPACING.lg,
  },
  profileHeader: {
    flexDirection: 'row',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  name: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginRight: SPACING.sm,
  },
  firm: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    marginBottom: SPACING.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  location: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stars: {
    fontSize: FONT_SIZES.md,
    color: '#FFD700',
    marginRight: SPACING.xs,
  },
  rating: {
    marginLeft: SPACING.xs,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  reviewCount: {
    marginLeft: SPACING.xs,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  experience: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  section: {
    backgroundColor: COLORS.background.primary,
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  specialties: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  specialtyTag: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  specialtyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
  },
  bio: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    lineHeight: 24,
  },
  education: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  hourlyRate: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  priceUnit: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    marginLeft: SPACING.xs,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  callButton: {
    flex: 1,
  },
  consultButton: {
    flex: 1,
  },
  locationChevron: {
    marginLeft: SPACING.xs,
  },
  viewDetailsButton: {
    marginTop: SPACING.md,
    alignSelf: 'flex-start',
  },
  viewDetailsText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  ratingChevron: {
    marginLeft: 4,
  },
});
