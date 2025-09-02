import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { CommunityCard } from '../components/social/CommunityCard';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { messageService } from '../services/api';
import { formatTime } from '../utils';
import { TabNavigationProps } from '../types';

interface ChatItem {
  id: string;
  name: string;
  lastMessage: string;
  timestamp: Date;
  unread: number;
  avatar?: string;
  lawyerId?: string;
  clientId?: string;
}

export default function ChatScreen({ navigation }: TabNavigationProps<'Chat'>) {
  const { user } = useAuth();
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [communityExpanded, setCommunityExpanded] = useState(true);
  const [animatedHeight] = useState(new Animated.Value(1));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      setLoading(true);
      setError(null);
      const conversations = await messageService.getConversations(user?.id || '');
      setChats(conversations);
    } catch (err) {
      setError('加载聊天列表失败');
      console.error('Load chats error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadChats();
    setRefreshing(false);
  };

  const handleChatPress = (chat: ChatItem) => {
    navigation.navigate('ChatDetail', {
      chatId: chat.id,
      chatName: chat.name,
      lawyerId: chat.lawyerId,
      clientId: chat.clientId,
    });
  };

  const handleCommunityPress = (communityType: 'lawyer' | 'client' | 'common', communityName: string) => {
    navigation.navigate('Community', {
      communityType,
      communityName,
    });
  };

  const getCommunityAccess = () => {
    const userType = user?.userType;
    return {
      lawyer: userType === 'lawyer',
      client: userType === 'client',
      common: true,
    };
  };

  const toggleCommunitySection = () => {
    const toValue = communityExpanded ? 0 : 1;
    setCommunityExpanded(!communityExpanded);
    
    Animated.timing(animatedHeight, {
      toValue,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const renderCommunitySection = () => {
    const access = getCommunityAccess();
    
    return (
      <View style={styles.communitySection}>
        <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={toggleCommunitySection}
          activeOpacity={0.7}
        >
          <Text style={styles.sectionTitle}>社区</Text>
          <Ionicons 
            name={communityExpanded ? "chevron-up" : "chevron-down"} 
            size={20} 
            color={COLORS.text.secondary} 
          />
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.communityCards,
            {
              maxHeight: animatedHeight.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 500], // Adjust based on actual content height
              }),
              opacity: animatedHeight,
            }
          ]}
        >
          <CommunityCard
            title="律师社区"
            description="专业律师交流平台，分享法律见解和执业经验"
            icon="briefcase"
            memberCount={1250}
            postCount={3420}
            onPress={() => handleCommunityPress('lawyer', '律师社区')}
            disabled={!access.lawyer}
          />
          
          <CommunityCard
            title="用户社区"
            description="用户交流平台，分享法律咨询经验和心得"
            icon="people"
            memberCount={5680}
            postCount={8920}
            onPress={() => handleCommunityPress('client', '用户社区')}
            disabled={!access.client}
          />
          
          <CommunityCard
            title="共同社区"
            description="律师与用户共同交流的开放平台"
            icon="globe"
            memberCount={6930}
            postCount={12340}
            onPress={() => handleCommunityPress('common', '共同社区')}
            disabled={!access.common}
          />
        </Animated.View>
      </View>
    );
  };

  const renderChatItem = ({ item }: { item: ChatItem }) => (
    <TouchableOpacity 
      style={styles.chatItem}
      onPress={() => handleChatPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.avatar}>
        <Ionicons name="person" size={24} color={COLORS.text.secondary} />
      </View>
      
      <View style={styles.chatContent}>
        <View style={styles.chatHeader}>
          <Text style={styles.chatName}>{item.name}</Text>
          <Text style={styles.timestamp}>
            {formatTime(item.timestamp)}
          </Text>
        </View>
        
        <View style={styles.chatFooter}>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.lastMessage}
          </Text>
          {item.unread > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{item.unread}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>消息</Text>
      </View>

      <View style={styles.content}>
        {renderCommunitySection()}
        
        <View style={styles.chatSection}>
          {loading && !refreshing ? (
            <LoadingSpinner text="加载中..." />
          ) : error ? (
            <EmptyState
              icon="alert-circle"
              title="加载失败"
              message={error}
              actionText="重试"
              onAction={loadChats}
            />
          ) : chats.length === 0 ? (
            <EmptyState
              icon="chatbubbles-outline"
              title="暂无消息"
              message="您还没有任何聊天记录"
            />
          ) : (
            <FlatList
              data={chats}
              renderItem={renderChatItem}
              keyExtractor={(item) => item.id}
              style={styles.chatList}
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  header: {
    padding: SPACING.lg,
    paddingTop: 60,
    backgroundColor: COLORS.background.primary,
  },
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  content: {
    flex: 1,
  },
  communitySection: {
    backgroundColor: COLORS.background.primary,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  chatSection: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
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
  communityCards: {
    overflow: 'hidden',
  },
  chatList: {
    backgroundColor: COLORS.background.primary,
    paddingHorizontal: SPACING.lg,
  },
  chatItem: {
    flexDirection: 'row',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  chatContent: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  chatName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  timestamp: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
  },
  chatFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    flex: 1,
    marginRight: SPACING.sm,
  },
  unreadBadge: {
    backgroundColor: COLORS.error,
    borderRadius: BORDER_RADIUS.round,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
  },
  unreadText: {
    color: COLORS.background.primary,
    fontSize: FONT_SIZES.xs,
    fontWeight: 'bold',
  },
});
