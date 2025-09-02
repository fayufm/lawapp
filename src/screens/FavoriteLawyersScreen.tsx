import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProps, LawyerProfile } from '../types';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { LawyerCard } from '../components/lawyer';
import { COLORS, FONT_SIZES, SPACING } from '../constants';
import { DataPersistence } from '../utils/storageUtils';
import { lawyerService } from '../services/api';

export default function FavoriteLawyersScreen({ navigation }: NavigationProps<'FavoriteLawyers'>) {
  const [favoriteLawyers, setFavoriteLawyers] = useState<LawyerProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadFavoriteLawyers();
  }, []);

  const loadFavoriteLawyers = async () => {
    try {
      setLoading(true);
      const dataPersistence = DataPersistence.getInstance();
      const favoriteIds = await dataPersistence.getFavoriteLawyers();
      
      if (favoriteIds.length > 0) {
        // 获取收藏律师的详细信息
        const lawyers = await Promise.all(
          favoriteIds.map(id => lawyerService.getLawyerById(id))
        );
        
        setFavoriteLawyers(lawyers.filter(lawyer => lawyer !== null) as LawyerProfile[]);
      } else {
        setFavoriteLawyers([]);
      }
    } catch (error) {
      Alert.alert('错误', '加载收藏列表失败');
      console.error('Load favorite lawyers error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadFavoriteLawyers();
    setRefreshing(false);
  };

  const handleRemoveFavorite = (lawyerId: string) => {
    Alert.alert(
      '取消收藏',
      '确定要取消收藏这位律师吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            try {
              const dataPersistence = DataPersistence.getInstance();
              await dataPersistence.removeFavoriteLawyer(lawyerId);
              
              // 更新本地状态
              setFavoriteLawyers(prev => prev.filter(lawyer => lawyer.id !== lawyerId));
              
              Alert.alert('成功', '已取消收藏');
            } catch (error) {
              Alert.alert('错误', '取消收藏失败');
            }
          }
        }
      ]
    );
  };

  const handleLawyerPress = (lawyer: LawyerProfile) => {
    navigation.navigate('LawyerDetail', {
      lawyerId: lawyer.id,
      lawyerName: lawyer.name,
      lawyerSpecialties: lawyer.specialties,
      lawyerRating: lawyer.rating,
      lawyerExperience: lawyer.experience,
      lawyerLocation: typeof lawyer.location === 'string' ? lawyer.location : `${lawyer.location.city} ${lawyer.location.district}`,
      lawyerBio: lawyer.bio,
      lawyerVerified: lawyer.verified
    });
  };

  const renderLawyerItem = ({ item }: { item: LawyerProfile }) => (
    <View style={styles.lawyerItem}>
      <LawyerCard
        lawyer={item}
        onPress={handleLawyerPress}
      />
      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={() => handleRemoveFavorite(item.id)}
      >
        <Ionicons name="heart" size={24} color={COLORS.error} />
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>收藏的律师</Text>
        </View>
        <LoadingSpinner text="加载中..." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>收藏的律师</Text>
      </View>

      {favoriteLawyers.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="暂无收藏"
          message="您还没有收藏任何律师，去搜索页面找找合适的律师吧"
          actionText="去搜索"
          onAction={() => navigation.navigate('MainTabs')}
        />
      ) : (
        <FlatList
          data={favoriteLawyers}
          renderItem={renderLawyerItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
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
  listContainer: {
    padding: SPACING.lg,
  },
  lawyerItem: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  favoriteButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    backgroundColor: COLORS.background.primary,
    borderRadius: 20,
    padding: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
