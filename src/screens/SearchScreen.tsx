import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LawyerProfile, TabNavigationProps } from '../types';
import { Input, LoadingSpinner, EmptyState } from '../components/common';
import { LawyerCard } from '../components/lawyer';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS, LAWYER_SPECIALTIES } from '../constants';
import { lawyerService } from '../services/api';
import { useDebounce } from '../utils/performance';

const mockLawyers: LawyerProfile[] = [
  {
    id: '1',
    email: 'lawyer1@example.com',
    name: '张律师',
    phone: '13800138001',
    userType: 'lawyer',
    licenseNumber: 'A12345678',
    specialties: ['民事纠纷', '合同法'],
    experience: 8,
    education: '北京大学法学院',
    firm: '北京某律师事务所',
    firmDescription: '专业的综合性律师事务所',
    firmAddress: '北京市朝阳区某街道123号',
    firmCertification: '执业许可证号：A12345',
    location: {
      city: '北京',
      district: '朝阳区',
      address: '朝阳区某街道123号',
    },
    rating: 4.8,
    reviewCount: 156,
    hourlyRate: 500,
    bio: '专业处理民事纠纷和合同法相关案件，经验丰富。',
    verified: true,
    availableHours: {},
    createdAt: new Date(),
  },
];

export default function SearchScreen({ navigation, route }: TabNavigationProps<'Search'>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSpecialtiesExpanded, setIsSpecialtiesExpanded] = useState(false);
  const [nearbySearch, setNearbySearch] = useState(false);
  const [userLocation, setUserLocation] = useState<{latitude: number; longitude: number} | null>(null);

  // 防抖搜索函数
  const debouncedSearch = useDebounce(async (query: string) => {
    try {
      setLoading(true);
      setError(null);
      const results = await lawyerService.searchLawyers(query);
      setLawyers(results);
    } catch (err) {
      setError('搜索失败，请重试');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, 500);

  useEffect(() => {
    // 检查是否是附近律师搜索
    if (route.params?.nearbySearch && route.params?.userLocation) {
      setNearbySearch(true);
      setUserLocation(route.params.userLocation);
      loadNearbyLawyers(route.params.userLocation);
    } else {
      loadLawyers();
    }
  }, []);

  useEffect(() => {
    if (searchQuery) {
      debouncedSearch(searchQuery);
    } else {
      loadLawyers();
    }
  }, [searchQuery]);

  useEffect(() => {
    if (selectedCategory) {
      filterByCategory();
    } else {
      loadLawyers();
    }
  }, [selectedCategory]);

  const loadLawyers = async () => {
    try {
      setLoading(true);
      setError(null);
      const results = await lawyerService.getLawyers();
      setLawyers(results);
    } catch (err) {
      setError('加载律师列表失败');
      console.error('Load lawyers error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadNearbyLawyers = async (location: {latitude: number; longitude: number}) => {
    try {
      setLoading(true);
      setError(null);
      // 获取附近律师（这里可以根据距离排序）
      const allLawyers = await lawyerService.getLawyers();
      // 模拟按距离排序的逻辑
      const nearbyLawyers = allLawyers.sort((a, b) => {
        // 这里应该计算实际距离，现在只是模拟
        return Math.random() - 0.5;
      });
      setLawyers(nearbyLawyers);
    } catch (err) {
      setError('加载附近律师失败');
      console.error('Load nearby lawyers error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterByCategory = async () => {
    try {
      setLoading(true);
      setError(null);
      const results = await lawyerService.getLawyers({ specialty: selectedCategory });
      setLawyers(results);
    } catch (err) {
      setError('筛选失败');
      console.error('Filter error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLawyers();
    setRefreshing(false);
  };

  const renderLawyerCard = ({ item }: { item: LawyerProfile }) => (
    <LawyerCard
      lawyer={item}
      onPress={() => navigation.navigate('LawyerDetail', { 
        lawyerId: item.id,
        lawyerName: item.name,
        lawyerSpecialties: item.specialties,
        lawyerRating: item.rating,
        lawyerExperience: item.experience,
        lawyerLocation: typeof item.location === 'string' ? item.location : `${item.location.city} ${item.location.district}`,
        lawyerBio: item.bio,
        lawyerVerified: item.verified
      })}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{nearbySearch ? '附近律师' : '搜索律师'}</Text>
        {nearbySearch && (
          <Text style={styles.subtitle}>为您推荐附近的专业律师</Text>
        )}
      </View>

      <View style={styles.searchContainer}>
        <Input
          placeholder="搜索律师姓名或专业领域"
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon="search"
          style={styles.searchInput}
        />
      </View>

      <View style={styles.categoriesContainer}>
        <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={() => setIsSpecialtiesExpanded(!isSpecialtiesExpanded)}
        >
          <Text style={styles.sectionTitle}>专业领域</Text>
          <Ionicons 
            name={isSpecialtiesExpanded ? "chevron-up" : "chevron-down"} 
            size={20} 
            color={COLORS.text.secondary} 
          />
        </TouchableOpacity>
        
        {isSpecialtiesExpanded && (
          <View style={styles.categories}>
            {LAWYER_SPECIALTIES.map((category: string, index: number) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.categoryTag,
                  selectedCategory === category && styles.categoryTagActive
                ]}
                onPress={() => setSelectedCategory(
                  selectedCategory === category ? '' : category
                )}
              >
                <Text style={[
                  styles.categoryText,
                  selectedCategory === category && styles.categoryTextActive
                ]}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {loading && !refreshing ? (
        <LoadingSpinner text="搜索中..." />
      ) : error ? (
        <EmptyState
          icon="alert-circle"
          title="搜索失败"
          message={error}
          actionText="重试"
          onAction={loadLawyers}
        />
      ) : lawyers.length === 0 ? (
        <EmptyState
          icon="search"
          title="暂无结果"
          message={searchQuery || selectedCategory ? "未找到符合条件的律师" : "暂无律师信息"}
        />
      ) : (
        <FlatList
          data={lawyers}
          renderItem={renderLawyerCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  header: {
    padding: SPACING.lg,
    paddingTop: 60,
    backgroundColor: COLORS.white,
  },
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
  searchContainer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
  },
  searchInput: {
    marginBottom: 0,
  },
  categoriesContainer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    marginTop: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryTag: {
    backgroundColor: COLORS.background.card,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    marginRight: SPACING.md,
    marginBottom: SPACING.md,
  },
  categoryTagActive: {
    backgroundColor: COLORS.primary,
  },
  categoryText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  categoryTextActive: {
    color: COLORS.white,
  },
  listContainer: {
    paddingBottom: SPACING.lg,
  },
});
