import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS, LAWYER_SPECIALTIES } from '../constants';
import { NavigationProps, LawyerProfile } from '../types';
import { lawyerService } from '../services/api';

interface SearchFilters {
  keyword: string;
  specialties: string[];
  location: {
    city: string;
    district: string;
  };
  experience: {
    min: number;
    max: number;
  };
  hourlyRate: {
    min: number;
    max: number;
  };
  rating: number;
  availability: 'all' | 'available' | 'busy';
  verified: boolean;
}

interface SearchResult extends LawyerProfile {
  matchScore: number;
  distance?: number;
}

export default function AdvancedSearchScreen({ navigation }: NavigationProps<'AdvancedSearch'>) {
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showFilters, setShowFilters] = useState(true);
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'experience' | 'price'>('relevance');
  const [showSortModal, setShowSortModal] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    keyword: '',
    specialties: [],
    location: {
      city: '',
      district: '',
    },
    experience: {
      min: 0,
      max: 30,
    },
    hourlyRate: {
      min: 100,
      max: 2000,
    },
    rating: 0,
    availability: 'all',
    verified: false,
  });

  useEffect(() => {
    // 初始加载推荐律师
    loadRecommendedLawyers();
  }, []);

  const loadRecommendedLawyers = async () => {
    try {
      setLoading(true);
      const lawyers = await lawyerService.getRecommendedLawyers();
      const results = lawyers.map(lawyer => ({
        ...lawyer,
        matchScore: Math.random() * 100,
      }));
      setSearchResults(results);
    } catch (error) {
      console.error('Load recommended lawyers error:', error);
    } finally {
      setLoading(false);
    }
  };

  const sortResults = (sortType: 'relevance' | 'rating' | 'experience' | 'price') => {
    const sorted = [...searchResults].sort((a, b) => {
      switch (sortType) {
        case 'rating':
          return b.rating - a.rating;
        case 'experience':
          return b.experience - a.experience;
        case 'price':
          return a.hourlyRate - b.hourlyRate;
        case 'relevance':
        default:
          return b.matchScore - a.matchScore;
      }
    });
    setSearchResults(sorted);
  };

  const performSearch = async () => {
    try {
      setLoading(true);
      
      // 实际搜索逻辑应该基于筛选条件
      const filteredResults = await searchWithFilters(filters);
      setSearchResults(filteredResults);
      
    } catch (error) {
      console.error('Search error:', error);
      // 显示错误状态
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const searchWithFilters = async (searchFilters: SearchFilters): Promise<SearchResult[]> => {
    // 模拟搜索API调用
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockResults: SearchResult[] = [
        {
          id: '1',
          name: '张律师',
          email: 'zhang@example.com',
          phone: '13800138001',
          userType: 'lawyer',
          specialties: ['合同法', '公司法'],
          experience: 8,
          rating: 4.8,
          reviewCount: 156,
          hourlyRate: 500,
          location: {
            city: '北京',
            district: '朝阳区',
            address: '朝阳区建国门外大街1号',
          },
          verified: true,
          avatar: '',
          bio: '专业从事合同纠纷和公司法务',
          education: '北京大学法学院',
          firm: '北京某律师事务所',
          licenseNumber: 'A123456789',
          availableHours: {},
          createdAt: new Date(),
          matchScore: 95.5,
          distance: 2.3,
        },
        {
          id: '2',
          name: '李律师',
          email: 'li@example.com',
          phone: '13800138002',
          userType: 'lawyer',
          specialties: ['劳动法', '民事纠纷'],
          experience: 12,
          rating: 4.9,
          reviewCount: 203,
          hourlyRate: 600,
          location: {
            city: '北京',
            district: '海淀区',
            address: '海淀区中关村大街1号',
          },
          verified: true,
          avatar: '',
          bio: '资深劳动法专家',
          education: '清华大学法学院',
          firm: '北京知名律师事务所',
          licenseNumber: 'B987654321',
          availableHours: {},
          createdAt: new Date(),
          matchScore: 92.3,
          distance: 5.1,
        },
      ];
      
      // 根据筛选条件过滤结果
      let filteredResults = mockResults;
      
      if (searchFilters.keyword) {
        filteredResults = filteredResults.filter(lawyer => 
          lawyer.name.includes(searchFilters.keyword) ||
          lawyer.specialties.some(s => s.includes(searchFilters.keyword))
        );
      }
      
      if (searchFilters.specialties.length > 0) {
        filteredResults = filteredResults.filter(lawyer => 
          searchFilters.specialties.some(s => lawyer.specialties.includes(s))
        );
      }
      
      if (searchFilters.location.city) {
        filteredResults = filteredResults.filter(lawyer => 
          typeof lawyer.location === 'object' && lawyer.location.city.includes(searchFilters.location.city)
        );
      }
      
      if (searchFilters.experience.min > 0 || searchFilters.experience.max < 30) {
        filteredResults = filteredResults.filter(lawyer => 
          lawyer.experience >= searchFilters.experience.min && 
          lawyer.experience <= searchFilters.experience.max
        );
      }
      
      if (searchFilters.hourlyRate.min > 100 || searchFilters.hourlyRate.max < 2000) {
        filteredResults = filteredResults.filter(lawyer => 
          lawyer.hourlyRate >= searchFilters.hourlyRate.min && 
          lawyer.hourlyRate <= searchFilters.hourlyRate.max
        );
      }
      
      if (searchFilters.rating > 0) {
        filteredResults = filteredResults.filter(lawyer => lawyer.rating >= searchFilters.rating);
      }
      
      if (searchFilters.verified) {
        filteredResults = filteredResults.filter(lawyer => lawyer.verified);
      }
      
      return filteredResults;
  };

  const updateFilter = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const updateLocationFilter = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      location: {
        ...prev.location,
        [key]: value,
      },
    }));
  };

  const updateRangeFilter = (type: 'experience' | 'hourlyRate', key: 'min' | 'max', value: number) => {
    setFilters(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [key]: value,
      },
    }));
  };

  const toggleSpecialty = (specialty: string) => {
    const currentSpecialties = filters.specialties;
    const updatedSpecialties = currentSpecialties.includes(specialty)
      ? currentSpecialties.filter(s => s !== specialty)
      : [...currentSpecialties, specialty];
    
    updateFilter('specialties', updatedSpecialties);
  };

  const clearFilters = () => {
    setFilters({
      keyword: '',
      specialties: [],
      location: {
        city: '',
        district: '',
      },
      experience: {
        min: 0,
        max: 30,
      },
      hourlyRate: {
        min: 100,
        max: 2000,
      },
      rating: 0,
      availability: 'all',
      verified: false,
    });
  };

  const renderFilterSection = () => (
    <Card style={styles.filtersCard}>
      <View style={styles.filtersHeader}>
        <Text style={styles.filtersTitle}>搜索筛选</Text>
        <TouchableOpacity onPress={() => setShowFilters(!showFilters)}>
          <Ionicons 
            name={showFilters ? 'chevron-up' : 'chevron-down'} 
            size={20} 
            color={COLORS.text.primary} 
          />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.filtersContent}>
          {/* 关键词搜索 */}
          <Input
            label="关键词"
            placeholder="输入律师姓名、专业领域等"
            value={filters.keyword}
            onChangeText={(value) => updateFilter('keyword', value)}
            style={styles.filterInput}
          />

          {/* 专业领域 */}
          <Text style={styles.filterLabel}>专业领域</Text>
          <View style={styles.specialtiesContainer}>
            {LAWYER_SPECIALTIES.map((specialty) => (
              <TouchableOpacity
                key={specialty}
                style={[
                  styles.specialtyTag,
                  filters.specialties.includes(specialty) && styles.specialtyTagActive
                ]}
                onPress={() => toggleSpecialty(specialty)}
              >
                <Text style={[
                  styles.specialtyText,
                  filters.specialties.includes(specialty) && styles.specialtyTextActive
                ]}>
                  {specialty}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 地理位置 */}
          <Text style={styles.filterLabel}>地理位置</Text>
          <View style={styles.locationContainer}>
            <View style={styles.locationInputWrapper}>
              <Input
                placeholder="城市"
                value={filters.location.city}
                onChangeText={(value) => updateLocationFilter('city', value)}
                style={styles.locationInput}
              />
            </View>
            <View style={styles.locationInputWrapper}>
              <Input
                placeholder="区域"
                value={filters.location.district}
                onChangeText={(value) => updateLocationFilter('district', value)}
                style={styles.locationInput}
              />
            </View>
          </View>

          {/* 执业年限 */}
          <Text style={styles.filterLabel}>
            执业年限: {filters.experience.min}-{filters.experience.max}年
          </Text>
          <View style={styles.rangeContainer}>
            <View style={styles.rangeInputWrapper}>
              <Input
                placeholder="最少"
                value={filters.experience.min.toString()}
                onChangeText={(value) => updateRangeFilter('experience', 'min', parseInt(value) || 0)}
                keyboardType="numeric"
                style={styles.rangeInput}
              />
            </View>
            <Text style={styles.rangeSeparator}>-</Text>
            <View style={styles.rangeInputWrapper}>
              <Input
                placeholder="最多"
                value={filters.experience.max.toString()}
                onChangeText={(value) => updateRangeFilter('experience', 'max', parseInt(value) || 30)}
                keyboardType="numeric"
                style={styles.rangeInput}
              />
            </View>
          </View>

          {/* 咨询费用 */}
          <Text style={styles.filterLabel}>
            咨询费用: ¥{filters.hourlyRate.min}-{filters.hourlyRate.max}/小时
          </Text>
          <View style={styles.rangeContainer}>
            <View style={styles.rangeInputWrapper}>
              <Input
                placeholder="最低"
                value={filters.hourlyRate.min.toString()}
                onChangeText={(value) => updateRangeFilter('hourlyRate', 'min', parseInt(value) || 100)}
                keyboardType="numeric"
                style={styles.rangeInput}
              />
            </View>
            <Text style={styles.rangeSeparator}>-</Text>
            <View style={styles.rangeInputWrapper}>
              <Input
                placeholder="最高"
                value={filters.hourlyRate.max.toString()}
                onChangeText={(value) => updateRangeFilter('hourlyRate', 'max', parseInt(value) || 2000)}
                keyboardType="numeric"
                style={styles.rangeInput}
              />
            </View>
          </View>

          {/* 最低评分 */}
          <Text style={styles.filterLabel}>最低评分</Text>
          <View style={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <TouchableOpacity
                key={rating}
                style={[
                  styles.ratingButton,
                  filters.rating >= rating && styles.ratingButtonActive
                ]}
                onPress={() => updateFilter('rating', rating)}
              >
                <Ionicons 
                  name="star" 
                  size={20} 
                  color={filters.rating >= rating ? COLORS.warning : COLORS.lightGray} 
                />
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.clearRatingButton}
              onPress={() => updateFilter('rating', 0)}
            >
              <Text style={styles.clearRatingText}>清除</Text>
            </TouchableOpacity>
          </View>

          {/* 可用性 */}
          <Text style={styles.filterLabel}>可用性</Text>
          <View style={styles.availabilityContainer}>
            {[
              { key: 'all', label: '全部' },
              { key: 'available', label: '可预约' },
              { key: 'busy', label: '繁忙' },
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.availabilityButton,
                  filters.availability === option.key && styles.availabilityButtonActive
                ]}
                onPress={() => updateFilter('availability', option.key)}
              >
                <Text style={[
                  styles.availabilityText,
                  filters.availability === option.key && styles.availabilityTextActive
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 认证状态 */}
          <TouchableOpacity
            style={styles.verifiedContainer}
            onPress={() => updateFilter('verified', !filters.verified)}
          >
            <Ionicons 
              name={filters.verified ? 'checkbox' : 'square-outline'} 
              size={20} 
              color={filters.verified ? COLORS.primary : COLORS.lightGray} 
            />
            <Text style={styles.verifiedText}>仅显示认证律师</Text>
          </TouchableOpacity>

          {/* 操作按钮 */}
          <View style={styles.filterActions}>
            <Button
              title="清除筛选"
              onPress={clearFilters}
              style={styles.clearButton}  
              textStyle={styles.clearButtonText}
            />
            <Button
              title="搜索"
              onPress={performSearch}
              style={styles.searchButton}
              loading={loading}
            />
          </View>
        </View>
      )}
    </Card>
  );

  const renderSearchResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={styles.resultCard}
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
    >
      <View style={styles.resultHeader}>
        <View style={styles.lawyerInfo}>
          <View style={styles.nameContainer}>
            <Text style={styles.lawyerName}>{item.name}</Text>
            {item.verified && (
              <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
            )}
          </View>
          <Text style={styles.lawyerFirm}>{item.firm}</Text>
        </View>
        <View style={styles.matchScore}>
          <Text style={styles.matchScoreText}>{item.matchScore.toFixed(1)}%</Text>
          <Text style={styles.matchLabel}>匹配度</Text>
        </View>
      </View>

      <View style={styles.specialtiesRow}>
        {item.specialties.slice(0, 3).map((specialty, index) => (
          <View key={index} style={styles.specialtyBadge}>
            <Text style={styles.specialtyBadgeText}>{specialty}</Text>
          </View>
        ))}
      </View>

      <View style={styles.resultStats}>
        <View style={styles.statItem}>
          <Ionicons name="star" size={14} color={COLORS.warning} />
          <Text style={styles.statText}>{item.rating}</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="time" size={14} color={COLORS.textSecondary} />
          <Text style={styles.statText}>{item.experience}年</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="card" size={14} color={COLORS.textSecondary} />
          <Text style={styles.statText}>¥{item.hourlyRate}/时</Text>
        </View>
        {item.distance && (
          <View style={styles.statItem}>
            <Ionicons name="location" size={14} color={COLORS.textSecondary} />
            <Text style={styles.statText}>{item.distance}km</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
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
        <Text style={styles.headerTitle}>高级搜索</Text>
      </View>

      <ScrollView style={styles.content}>
        {renderFilterSection()}

        <View style={styles.resultsSection}>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsTitle}>
              搜索结果 ({searchResults.length})
            </Text>
            <TouchableOpacity onPress={() => setShowSortModal(true)}>
              <Text style={styles.sortButton}>排序</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <LoadingSpinner text="搜索中..." />
          ) : searchResults.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="search" size={48} color={COLORS.text.secondary} />
              <Text style={styles.emptyStateTitle}>暂无搜索结果</Text>
              <Text style={styles.emptyStateText}>请尝试调整筛选条件</Text>
            </View>
          ) : (
            <FlatList
              data={searchResults}
              renderItem={renderSearchResult}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>

      {/* 排序模态框 */}
      {showSortModal && (
        <View style={styles.sortModalOverlay}>
          <View style={styles.sortModal}>
            <Text style={styles.sortModalTitle}>排序方式</Text>
            {[
              { key: 'relevance', label: '相关度' },
              { key: 'rating', label: '评分' },
              { key: 'experience', label: '经验' },
              { key: 'price', label: '价格' },
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                style={styles.sortOption}
                onPress={() => {
                  setSortBy(option.key as any);
                  setShowSortModal(false);
                  sortResults(option.key as any);
                }}
              >
                <Text style={[
                  styles.sortOptionText,
                  sortBy === option.key && styles.sortOptionTextActive
                ]}>
                  {option.label}
                </Text>
                {sortBy === option.key && (
                  <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.sortModalClose}
              onPress={() => setShowSortModal(false)}
            >
              <Text style={styles.sortModalCloseText}>取消</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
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
    backgroundColor: COLORS.white,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  content: {
    flex: 1,
  },
  filtersCard: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  filtersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  filtersTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  filtersContent: {
    marginTop: SPACING.md,
  },
  filterInput: {
    marginBottom: SPACING.md,
  },
  filterLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  specialtiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.lg,
  },
  specialtyTag: {
    backgroundColor: COLORS.lightGray,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  specialtyTagActive: {
    backgroundColor: COLORS.primary,
  },
  specialtyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  specialtyTextActive: {
    color: COLORS.white,
  },
  locationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  locationInputWrapper: {
    flex: 1,
  },
  locationInput: {
    marginBottom: 0,
  },
  rangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  rangeInputWrapper: {
    flex: 1,
  },
  rangeInput: {
    marginBottom: 0,
    height: 40,
  },
  rangeSeparator: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginHorizontal: SPACING.md,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  ratingButton: {
    marginRight: SPACING.sm,
  },
  ratingButtonActive: {},
  clearRatingButton: {
    marginLeft: SPACING.md,
  },
  clearRatingText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
  },
  availabilityContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  availabilityButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    borderRadius: 6,
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  availabilityButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  availabilityText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  availabilityTextActive: {
    color: COLORS.white,
  },
  verifiedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  verifiedText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginLeft: SPACING.sm,
  },
  filterActions: {
    flexDirection: 'row',
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
  clearButton: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  clearButtonText: {
    color: COLORS.text,
  },
  searchButton: {
    flex: 1,
  },
  resultsSection: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  resultsTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  sortButton: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  resultCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  lawyerInfo: {
    flex: 1,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  lawyerName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginRight: SPACING.xs,
  },
  lawyerFirm: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  matchScore: {
    alignItems: 'center',
  },
  matchScoreText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  matchLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  specialtiesRow: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  specialtyBadge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    marginRight: SPACING.sm,
  },
  specialtyBadgeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
  },
  resultStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  // 空状态样式
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl * 2,
  },
  emptyStateTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  emptyStateText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    textAlign: 'center',
  },
  // 排序模态框样式
  sortModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sortModal: {
    backgroundColor: COLORS.background.primary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    width: '80%',
    maxWidth: 300,
  },
  sortModalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  sortOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  sortOptionText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
  },
  sortOptionTextActive: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  sortModalClose: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  sortModalCloseText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
  },
});
