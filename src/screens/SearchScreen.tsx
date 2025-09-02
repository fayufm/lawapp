import React, { useState, useEffect, useReducer, useCallback, useMemo } from 'react';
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
import Input from '../components/common/Input';
import VoiceSearchInput from '../components/common/VoiceSearchInput';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { LawyerCard } from '../components/lawyer';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS, LAWYER_SPECIALTIES } from '../constants';
// import { lawyerService } from '../services/lawyerService';
// import { debounce } from '../utils/performance';
import { useLocation } from '../hooks/useLocation';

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

// 搜索状态管理
interface SearchState {
  searchQuery: string;
  selectedCategory: string;
  lawyers: LawyerProfile[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  isSpecialtiesExpanded: boolean;
  nearbySearch: boolean;
  userLocation: {latitude: number; longitude: number} | null;
}

type SearchAction =
  | { type: 'SET_QUERY'; payload: string }
  | { type: 'SET_CATEGORY'; payload: string }
  | { type: 'SET_LAWYERS'; payload: LawyerProfile[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_REFRESHING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'TOGGLE_SPECIALTIES' }
  | { type: 'SET_NEARBY_SEARCH'; payload: { nearbySearch: boolean; userLocation: {latitude: number; longitude: number} | null } }
  | { type: 'RESET_SEARCH' };

const initialSearchState: SearchState = {
  searchQuery: '',
  selectedCategory: '',
  lawyers: [],
  loading: false,
  refreshing: false,
  error: null,
  isSpecialtiesExpanded: false,
  nearbySearch: false,
  userLocation: null,
};

const searchReducer = (state: SearchState, action: SearchAction): SearchState => {
  switch (action.type) {
    case 'SET_QUERY':
      return { ...state, searchQuery: action.payload, lawyers: [] };
    case 'SET_CATEGORY':
      return { ...state, selectedCategory: action.payload };
    case 'SET_LAWYERS':
      return { ...state, lawyers: action.payload, loading: false, error: null };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_REFRESHING':
      return { ...state, refreshing: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'TOGGLE_SPECIALTIES':
      return { ...state, isSpecialtiesExpanded: !state.isSpecialtiesExpanded };
    case 'SET_NEARBY_SEARCH':
      return { ...state, nearbySearch: action.payload.nearbySearch, userLocation: action.payload.userLocation };
    case 'RESET_SEARCH':
      return { ...initialSearchState };
    default:
      return state;
  }
};

export const SearchScreen: React.FC<TabNavigationProps<'Search'>> = ({ navigation, route }) => {
  const [state, dispatch] = useReducer(searchReducer, initialSearchState);
  const { location, loading: locationLoading, error: locationError, requestLocation, hasPermission } = useLocation();

  // 使用防抖处理搜索
  const debouncedSearch = useCallback((query: string) => {
    if (query.trim()) {
      handleSearch(query);
    } else {
      loadRecommendedLawyers();
    }
  }, []);

  useEffect(() => {
    // 检查是否是附近律师搜索
    if (route.params?.nearbySearch && route.params?.userLocation) {
      dispatch({ 
        type: 'SET_NEARBY_SEARCH', 
        payload: { nearbySearch: true, userLocation: route.params.userLocation } 
      });
      loadNearbyLawyers(route.params.userLocation);
    } else {
      // 默认加载推荐律师
      loadRecommendedLawyers();
    }
  }, []);

  useEffect(() => {
    if (state.searchQuery) {
      debouncedSearch(state.searchQuery);
    } else if (state.selectedCategory) {
      filterByCategory();
    } else {
      loadRecommendedLawyers();
    }
  }, [state.searchQuery, debouncedSearch]);

  useEffect(() => {
    if (state.selectedCategory) {
      filterByCategory();
    } else if (!state.searchQuery) {
      loadRecommendedLawyers();
    }
  }, [state.selectedCategory]);

  const loadLawyers = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      // const lawyers = await lawyerService.getLawyers();
      // 使用模拟数据
      dispatch({ type: 'SET_LAWYERS', payload: mockLawyers });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: '加载律师列表失败' });
      console.error('Load lawyers error:', err);
    }
  }, []);

  const loadRecommendedLawyers = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      // const lawyers = await lawyerService.getRecommendedLawyers();
      // 使用模拟数据
      const recommendedLawyers = mockLawyers.sort((a: LawyerProfile, b: LawyerProfile) => {
        // 这里可以根据评分、成功率等排序
        return Math.random() - 0.5;
      });
      dispatch({ type: 'SET_LAWYERS', payload: recommendedLawyers });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: '加载推荐律师失败' });
      console.error('Load recommended lawyers error:', err);
    }
  }, []);

  const loadNearbyLawyers = useCallback(async (location: {latitude: number; longitude: number}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      // 获取附近律师（这里可以根据距离排序）
      // const allLawyers = await lawyerService.getLawyers();
      // 模拟按距离排序的逻辑
      const nearbyLawyers = mockLawyers.sort((a: LawyerProfile, b: LawyerProfile) => {
        // 这里应该根据实际距离计算
        return Math.random() - 0.5;
      });
      dispatch({ type: 'SET_LAWYERS', payload: nearbyLawyers });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: '加载附近律师失败' });
      console.error('Load nearby lawyers error:', err);
    }
  }, []);

  const filterByCategory = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      // const results = await lawyerService.getLawyers({ specialty: state.selectedCategory });
      // 使用模拟数据按专业筛选
      const filteredLawyers = mockLawyers.filter(lawyer => 
        lawyer.specialties.includes(state.selectedCategory)
      );
      dispatch({ type: 'SET_LAWYERS', payload: filteredLawyers });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: '筛选失败' });
      console.error('Filter error:', err);
    }
  }, [state.selectedCategory]);

  const handleSearch = useCallback(async (query: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      // const lawyers = await lawyerService.searchLawyers(query, state.selectedCategory);
      // 模拟搜索结果排序
      const sortedLawyers = mockLawyers.filter(lawyer => 
        lawyer.name.includes(query) || 
        lawyer.specialties.some(specialty => specialty.includes(query))
      ).sort((a: LawyerProfile, b: LawyerProfile) => {
        // 这里可以根据匹配度、评分等排序
        return Math.random() - 0.5;
      });
      dispatch({ type: 'SET_LAWYERS', payload: sortedLawyers });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: '搜索律师失败' });
      console.error('Search lawyers error:', err);
    }
  }, [state.selectedCategory]);

  const handleRefresh = useCallback(async () => {
    dispatch({ type: 'SET_REFRESHING', payload: true });
    await loadLawyers();
    dispatch({ type: 'SET_REFRESHING', payload: false });
  }, [loadLawyers]);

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
        <Text style={styles.title}>
          {state.nearbySearch ? '附近律师' : state.searchQuery || state.selectedCategory ? '搜索结果' : '找律师'}
        </Text>
        <Text style={styles.subtitle}>
          {state.nearbySearch 
            ? '为您推荐附近的专业律师' 
            : state.searchQuery || state.selectedCategory 
            ? '找到符合条件的专业律师' 
            : '专业律师为您提供法律服务'
          }
        </Text>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('CreateConsultation')}
        >
          <Ionicons name="add-circle" size={24} color="#2196F3" />
          <Text style={styles.actionText}>发布需求</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={async () => {
            // 直接使用默认位置，避免位置服务错误
            const defaultLocation = { latitude: 39.9042, longitude: 116.4074 };
            dispatch({ 
              type: 'SET_NEARBY_SEARCH', 
              payload: { nearbySearch: true, userLocation: defaultLocation } 
            });
            loadNearbyLawyers(defaultLocation);
            
            // 后台尝试获取真实位置（不阻塞用户操作）
            requestLocation().then(() => {
              if (location && (location.latitude !== defaultLocation.latitude || location.longitude !== defaultLocation.longitude)) {
                // 如果获取到了不同的真实位置，更新搜索结果
                dispatch({ 
                  type: 'SET_NEARBY_SEARCH', 
                  payload: { nearbySearch: true, userLocation: location } 
                });
                loadNearbyLawyers(location);
              }
            }).catch(() => {
              // 静默处理错误，不影响用户体验
            });
          }}
        >
          <Ionicons name="location" size={24} color="#2196F3" />
          <Text style={styles.actionText}>附近律师</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('AdvancedSearch')}
        >
          <Ionicons name="options" size={24} color="#2196F3" />
          <Text style={styles.actionText}>高级搜索</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <VoiceSearchInput
          placeholder="搜索律师姓名或专业领域"
          value={state.searchQuery}
          onChangeText={(text) => dispatch({ type: 'SET_QUERY', payload: text })}
          onVoiceTranscript={(text) => {
            dispatch({ type: 'SET_QUERY', payload: text });
            handleSearch(text);
          }}
          style={styles.searchInput}
        />
      </View>

      <View style={styles.categoriesContainer}>
        <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={() => dispatch({ type: 'TOGGLE_SPECIALTIES' })}
        >
          <Text style={styles.sectionTitle}>专业领域</Text>
          <Ionicons 
            name={state.isSpecialtiesExpanded ? "chevron-up" : "chevron-down"} 
            size={20} 
            color={COLORS.text.secondary} 
          />
        </TouchableOpacity>
        
        {state.isSpecialtiesExpanded && (
          <View style={styles.categories}>
            {LAWYER_SPECIALTIES.map((category: string, index: number) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.categoryTag,
                  state.selectedCategory === category && styles.categoryTagActive
                ]}
                onPress={() => dispatch({ 
                  type: 'SET_CATEGORY', 
                  payload: state.selectedCategory === category ? '' : category 
                })}
              >
                <Text style={[
                  styles.categoryText,
                  state.selectedCategory === category && styles.categoryTextActive
                ]}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {state.loading && !state.refreshing ? (
        <LoadingSpinner text="搜索中..." />
      ) : state.error ? (
        <EmptyState
          icon="alert-circle"
          title="搜索失败"
          message={state.error}
          actionText="重试"
          onAction={loadLawyers}
        />
      ) : state.lawyers.length === 0 ? (
        <EmptyState
          icon="search"
          title="暂无结果"
          message={state.searchQuery || state.selectedCategory ? "未找到符合条件的律师" : "暂无律师信息"}
        />
      ) : (
        <FlatList
          data={state.lawyers}
          renderItem={renderLawyerCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={state.refreshing}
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
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    marginBottom: SPACING.md,
  },
  actionButton: {
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.background.card,
    borderRadius: BORDER_RADIUS.md,
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
  actionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.primary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
});

export default SearchScreen;
