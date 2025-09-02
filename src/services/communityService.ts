import { CommunityPost, CommunityComment } from '../types';

// 模拟社区服务
class CommunityService {
  private posts: CommunityPost[] = [];
  private comments: CommunityComment[] = [];

  // 获取社区帖子
  async getCommunityPosts(communityType: 'lawyer' | 'client' | 'common', page: number = 1, limit: number = 10): Promise<CommunityPost[]> {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 800));

    const mockPosts: CommunityPost[] = [
      {
        id: '1',
        title: '关于劳动合同纠纷的处理建议',
        content: '在处理劳动合同纠纷时，需要注意以下几个要点：首先要收集相关证据，包括合同原件、工资条、考勤记录等。其次要了解相关法律条文，特别是《劳动合同法》的相关规定。最后建议寻求专业律师的帮助，以确保自己的权益得到最大保护。',
        author: communityType === 'lawyer' ? '张律师' : '用户小李',
        authorId: communityType === 'lawyer' ? 'lawyer_001' : 'client_001',
        authorType: communityType === 'lawyer' ? 'lawyer' : 'client',
        communityType,
        timestamp: new Date(),
        likes: 15,
        comments: 8,
        shares: 3,
        views: 156,
        isLiked: false,
        isBookmarked: false,
        tags: ['劳动法', '合同纠纷', '法律建议'],
        attachments: [],
      },
      {
        id: '2',
        title: '法律咨询经验分享',
        content: '最近遇到一个有趣的案例，想和大家分享一下。这是一个关于知识产权侵权的案件，涉及商标和专利双重保护。通过这个案例，我深刻体会到了知识产权保护的重要性，也学到了很多实用的法律知识。',
        author: communityType === 'lawyer' ? '李律师' : '用户小王',
        authorId: communityType === 'lawyer' ? 'lawyer_002' : 'client_002',
        authorType: communityType === 'lawyer' ? 'lawyer' : 'client',
        communityType,
        timestamp: new Date(Date.now() - 3600000),
        likes: 23,
        comments: 12,
        shares: 7,
        views: 289,
        isLiked: true,
        isBookmarked: false,
        tags: ['知识产权', '案例分享', '经验'],
        attachments: [],
      },
      {
        id: '3',
        title: '房产交易中的法律风险防范',
        content: '房产交易是人生中的重大决策，涉及金额巨大，法律风险也相对较高。本文将从合同签订、产权调查、资金监管等方面，为大家详细介绍房产交易中需要注意的法律问题。',
        author: communityType === 'lawyer' ? '王律师' : '用户小张',
        authorId: communityType === 'lawyer' ? 'lawyer_003' : 'client_003',
        authorType: communityType === 'lawyer' ? 'lawyer' : 'client',
        communityType,
        timestamp: new Date(Date.now() - 7200000),
        likes: 31,
        comments: 18,
        shares: 12,
        views: 445,
        isLiked: false,
        isBookmarked: true,
        tags: ['房产法', '交易风险', '法律防范'],
        attachments: [],
      },
    ];

    return mockPosts;
  }

  // 创建帖子
  async createPost(postData: Omit<CommunityPost, 'id' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'views' | 'isLiked' | 'isBookmarked'>): Promise<CommunityPost> {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newPost: CommunityPost = {
      ...postData,
      id: Date.now().toString(),
      timestamp: new Date(),
      likes: 0,
      comments: 0,
      shares: 0,
      views: 1,
      isLiked: false,
      isBookmarked: false,
    };

    this.posts.unshift(newPost);
    return newPost;
  }

  // 点赞/取消点赞
  async toggleLike(postId: string, userId: string): Promise<{ likes: number; isLiked: boolean }> {
    await new Promise(resolve => setTimeout(resolve, 300));

    // 模拟点赞逻辑
    const isCurrentlyLiked = Math.random() > 0.5;
    const newLikeCount = Math.floor(Math.random() * 100) + 1;

    return {
      likes: newLikeCount,
      isLiked: !isCurrentlyLiked,
    };
  }

  // 收藏/取消收藏
  async toggleBookmark(postId: string, userId: string): Promise<{ isBookmarked: boolean }> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const isCurrentlyBookmarked = Math.random() > 0.5;
    return {
      isBookmarked: !isCurrentlyBookmarked,
    };
  }

  // 搜索帖子
  async searchPosts(query: string, communityType: 'lawyer' | 'client' | 'common'): Promise<CommunityPost[]> {
    await new Promise(resolve => setTimeout(resolve, 500));

    const allPosts = await this.getCommunityPosts(communityType);
    
    if (!query.trim()) {
      return allPosts;
    }

    return allPosts.filter(post =>
      post.title.toLowerCase().includes(query.toLowerCase()) ||
      post.content.toLowerCase().includes(query.toLowerCase()) ||
      post.author.toLowerCase().includes(query.toLowerCase()) ||
      post.tags.some((tag: string) => tag.toLowerCase().includes(query.toLowerCase()))
    );
  }

  // 获取帖子评论
  async getPostComments(postId: string): Promise<CommunityComment[]> {
    await new Promise(resolve => setTimeout(resolve, 600));

    const mockComments: CommunityComment[] = [
      {
        id: '1',
        postId,
        content: '非常有用的分享，感谢！',
        author: '用户A',
        authorId: 'user_a',
        authorType: 'client',
        timestamp: new Date(Date.now() - 1800000),
        likes: 5,
        isLiked: false,
        replies: [],
      },
      {
        id: '2',
        postId,
        content: '我也遇到过类似的问题，确实需要专业指导。',
        author: '张律师',
        authorId: 'lawyer_zhang',
        authorType: 'lawyer',
        timestamp: new Date(Date.now() - 3600000),
        likes: 8,
        isLiked: true,
        replies: [
          {
            id: '2_1',
            parentId: '2',
            content: '如果需要具体咨询，可以私信我。',
            author: '张律师',
            authorId: 'lawyer_zhang',
            authorType: 'lawyer',
            timestamp: new Date(Date.now() - 3000000),
            likes: 3,
            isLiked: false,
          },
        ],
      },
    ];

    return mockComments;
  }

  // 添加评论
  async addComment(postId: string, content: string, userId: string, userType: 'lawyer' | 'client'): Promise<CommunityComment> {
    await new Promise(resolve => setTimeout(resolve, 800));

    const newComment: CommunityComment = {
      id: Date.now().toString(),
      postId,
      content,
      author: userType === 'lawyer' ? '当前律师' : '当前用户',
      authorId: userId,
      authorType: userType,
      timestamp: new Date(),
      likes: 0,
      isLiked: false,
      replies: [],
    };

    this.comments.unshift(newComment);
    return newComment;
  }
}

export const communityService = new CommunityService();
