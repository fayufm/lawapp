import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Card from '../components/common/Card';
import { CommunitySearchBar } from '../components/social/CommunitySearchBar';
import { CommunityFilterModal } from '../components/social/CommunityFilter';
import { CommunityAnalyticsModal } from '../components/social/CommunityAnalytics';
import { PostCard } from '../components/social/PostCard';
import { analyticsService } from '../services/analyticsService';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { NavigationProps, CommunityFilter } from '../types';
import { communityService } from '../services/communityService';

interface CommunityPost {
  id: string;
  title: string;
  content: string;
  author: string;
  authorType: 'lawyer' | 'client';
  timestamp: Date;
  likes: number;
  comments: number;
  isLiked: boolean;
  tags: string[];
}

interface CommunityScreenProps {
  navigation: any;
  route: {
    params: {
      communityType: 'lawyer' | 'client' | 'common';
      communityName: string;
    };
  };
}

export default function CommunityScreen({ navigation, route }: CommunityScreenProps) {
  const { user } = useAuth();
  const { communityType, communityName } = route.params;
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [currentFilter, setCurrentFilter] = useState<CommunityFilter>({
    sortBy: 'latest',
    timeRange: 'all',
    authorType: 'all',
    tags: [],
  });

  useEffect(() => {
    loadPosts();
  }, [communityType]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const postsData = await communityService.getCommunityPosts(communityType);
      setPosts(postsData);
      applyFiltersAndSearch(postsData, searchQuery, currentFilter);
    } catch (error) {
      console.error('Load posts error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPosts();
    setRefreshing(false);
  };

  const handleLike = (postId: string) => {
    setPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === postId
          ? {
              ...post,
              isLiked: !post.isLiked,
              likes: post.isLiked ? post.likes - 1 : post.likes + 1,
            }
          : post
      )
    );
  };

  const handleCreatePost = () => {
    navigation.navigate('CreatePost', { communityType });
  };

  const handleComment = (postId: string) => {
    // TODO: 实现评论功能
    console.log('Comment on post:', postId);
  };

  const handleShare = (postId: string) => {
    // TODO: 实现分享功能
    console.log('Share post:', postId);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFiltersAndSearch(posts, query, currentFilter);
  };

  const handleFilter = () => {
    setShowFilter(true);
  };

  const applyFiltersAndSearch = (postsData: CommunityPost[], query: string, filter: CommunityFilter) => {
    let filtered = [...postsData];

    // 应用搜索
    if (query.trim()) {
      filtered = filtered.filter(post => 
        post.title.toLowerCase().includes(query.toLowerCase()) ||
        post.content.toLowerCase().includes(query.toLowerCase()) ||
        post.author.toLowerCase().includes(query.toLowerCase()) ||
        post.tags.some((tag: string) => tag.toLowerCase().includes(query.toLowerCase()))
      );
    }

    // 应用作者类型筛选
    if (filter.authorType && filter.authorType !== 'all') {
      filtered = filtered.filter(post => post.authorType === filter.authorType);
    }

    // 应用标签筛选
    if (filter.tags && filter.tags.length > 0) {
      filtered = filtered.filter(post => 
        filter.tags!.some(tag => post.tags.includes(tag))
      );
    }

    // 应用排序
    switch (filter.sortBy) {
      case 'popular':
        filtered.sort((a, b) => (b.likes + b.comments) - (a.likes + a.comments));
        break;
      case 'mostLiked':
        filtered.sort((a, b) => b.likes - a.likes);
        break;
      case 'mostCommented':
        filtered.sort((a, b) => b.comments - a.comments);
        break;
      case 'latest':
      default:
        filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
        break;
    }

    setFilteredPosts(filtered);
  };

  const handleApplyFilter = (filter: CommunityFilter) => {
    setCurrentFilter(filter);
    applyFiltersAndSearch(posts, searchQuery, filter);
  };

  const handlePostPress = (postId: string) => {
    const post = posts.find(p => p.id === postId);
    navigation.navigate('PostDetail', {
      postId,
      post,
    });
  };

  const renderPost = ({ item }: { item: CommunityPost }) => (
    <PostCard
      id={item.id}
      title={item.title}
      content={item.content}
      author={item.author}
      authorType={item.authorType}
      timestamp={item.timestamp}
      likes={item.likes}
      comments={item.comments}
      isLiked={item.isLiked}
      onLike={handleLike}
      onComment={handleComment}
      onShare={handleShare}
      onPress={handlePostPress}
    />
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
        <Text style={styles.title}>{communityName}</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={handleCreatePost}
        >
          <Ionicons name="add" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
          />
        }
      >
        {loading ? (
          <LoadingSpinner text="加载中..." />
        ) : posts.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="暂无帖子"
            message="还没有人发布内容，快来发布第一个帖子吧！"
            actionText="发布帖子"
            onAction={handleCreatePost}
          />
        ) : (
          <>
            <CommunitySearchBar
              onSearch={handleSearch}
              onFilter={handleFilter}
              placeholder={`在${communityName}中搜索...`}
            />
            <FlatList
              data={filteredPosts}
              renderItem={renderPost}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              contentContainerStyle={styles.postsList}
            />
          </>
        )}
      </ScrollView>
      
      <CommunityFilterModal
        visible={showFilter}
        onClose={() => setShowFilter(false)}
        onApply={handleApplyFilter}
        currentFilter={currentFilter}
      />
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
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background.primary,
  },
  backButton: {
    padding: SPACING.xs,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    flex: 1,
    textAlign: 'center',
  },
  createButton: {
    padding: SPACING.xs,
  },
  content: {
    flex: 1,
  },
  postsList: {
    padding: SPACING.lg,
  },
});
