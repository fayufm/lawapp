// 社区相关类型定义

export type CommunityType = 'lawyer' | 'user' | 'common';

export interface CommunityPost {
  id: string;
  title: string;
  content: string;
  author: string;
  authorId: string;
  authorType: 'lawyer' | 'client';
  communityType: 'lawyer' | 'client' | 'common';
  timestamp: Date;
  likes: number;
  comments: number;
  shares: number;
  views: number;
  isLiked: boolean;
  isBookmarked: boolean;
  tags: string[];
  attachments: PostAttachment[];
}

export interface PostAttachment {
  id: string;
  type: 'image' | 'document' | 'link';
  url: string;
  fileName?: string;
  fileSize?: number;
  thumbnail?: string;
}

export interface CommunityComment {
  id: string;
  postId: string;
  parentId?: string; // 用于回复评论
  content: string;
  author: string;
  authorId: string;
  authorType: 'lawyer' | 'client';
  timestamp: Date;
  likes: number;
  isLiked: boolean;
  replies: CommunityCommentReply[];
}

export interface CommunityCommentReply {
  id: string;
  parentId: string;
  content: string;
  author: string;
  authorId: string;
  authorType: 'lawyer' | 'client';
  timestamp: Date;
  likes: number;
  isLiked: boolean;
}

export interface CommunityStats {
  memberCount: number;
  postCount: number;
  activeToday: number;
  topContributors: CommunityContributor[];
}

export interface CommunityContributor {
  id: string;
  name: string;
  type: 'lawyer' | 'client';
  postCount: number;
  likesReceived: number;
  avatar?: string;
}

export interface CommunityFilter {
  sortBy: 'latest' | 'popular' | 'mostLiked' | 'mostCommented';
  timeRange: 'today' | 'week' | 'month' | 'all';
  authorType?: 'lawyer' | 'client' | 'all';
  tags?: string[];
}

export interface PostDraft {
  title: string;
  content: string;
  tags: string[];
  attachments: PostAttachment[];
  communityType: 'lawyer' | 'client' | 'common';
}
