import AsyncStorage from '@react-native-async-storage/async-storage';
import { PostDraft } from '../types';

const DRAFT_STORAGE_KEY = 'community_post_drafts';

class DraftService {
  // 保存草稿
  async saveDraft(userId: string, draft: PostDraft): Promise<void> {
    try {
      const drafts = await this.getDrafts(userId);
      const draftId = `${userId}_${Date.now()}`;
      const draftWithId = {
        ...draft,
        id: draftId,
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      drafts[draftId] = draftWithId;
      await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts));
    } catch (error) {
      console.error('Save draft error:', error);
      throw new Error('保存草稿失败');
    }
  }

  // 获取用户的所有草稿
  async getUserDrafts(userId: string): Promise<PostDraft[]> {
    try {
      const drafts = await this.getDrafts(userId);
      return Object.values(drafts)
        .filter((draft: any) => draft.userId === userId)
        .sort((a: any, b: any) => b.updatedAt.getTime() - a.updatedAt.getTime());
    } catch (error) {
      console.error('Get user drafts error:', error);
      return [];
    }
  }

  // 获取所有草稿
  private async getDrafts(userId: string): Promise<Record<string, any>> {
    try {
      const draftsJson = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
      if (!draftsJson) return {};
      
      const drafts = JSON.parse(draftsJson);
      // 转换日期字符串为Date对象
      Object.values(drafts).forEach((draft: any) => {
        if (draft.createdAt) draft.createdAt = new Date(draft.createdAt);
        if (draft.updatedAt) draft.updatedAt = new Date(draft.updatedAt);
      });
      
      return drafts;
    } catch (error) {
      console.error('Get drafts error:', error);
      return {};
    }
  }

  // 更新草稿
  async updateDraft(draftId: string, updates: Partial<PostDraft>): Promise<void> {
    try {
      const draftsJson = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
      if (!draftsJson) throw new Error('草稿不存在');

      const drafts = JSON.parse(draftsJson);
      if (!drafts[draftId]) throw new Error('草稿不存在');

      drafts[draftId] = {
        ...drafts[draftId],
        ...updates,
        updatedAt: new Date(),
      };

      await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts));
    } catch (error) {
      console.error('Update draft error:', error);
      throw new Error('更新草稿失败');
    }
  }

  // 删除草稿
  async deleteDraft(draftId: string): Promise<void> {
    try {
      const draftsJson = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
      if (!draftsJson) return;

      const drafts = JSON.parse(draftsJson);
      delete drafts[draftId];

      await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts));
    } catch (error) {
      console.error('Delete draft error:', error);
      throw new Error('删除草稿失败');
    }
  }

  // 获取特定草稿
  async getDraft(draftId: string): Promise<PostDraft | null> {
    try {
      const draftsJson = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
      if (!draftsJson) return null;

      const drafts = JSON.parse(draftsJson);
      const draft = drafts[draftId];
      
      if (!draft) return null;

      // 转换日期字符串为Date对象
      if (draft.createdAt) draft.createdAt = new Date(draft.createdAt);
      if (draft.updatedAt) draft.updatedAt = new Date(draft.updatedAt);

      return draft;
    } catch (error) {
      console.error('Get draft error:', error);
      return null;
    }
  }

  // 清理过期草稿（超过30天）
  async cleanupExpiredDrafts(): Promise<void> {
    try {
      const draftsJson = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
      if (!draftsJson) return;

      const drafts = JSON.parse(draftsJson);
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      
      Object.keys(drafts).forEach(draftId => {
        const draft = drafts[draftId];
        const updatedAt = new Date(draft.updatedAt);
        
        if (updatedAt < thirtyDaysAgo) {
          delete drafts[draftId];
        }
      });

      await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts));
    } catch (error) {
      console.error('Cleanup expired drafts error:', error);
    }
  }

  // 自动保存草稿（防抖）
  private autoSaveTimeouts: Record<string, NodeJS.Timeout> = {};

  autoSaveDraft(userId: string, draft: PostDraft, delay: number = 2000): void {
    const key = `${userId}_autosave`;
    
    // 清除之前的定时器
    if (this.autoSaveTimeouts[key]) {
      clearTimeout(this.autoSaveTimeouts[key]);
    }

    // 设置新的定时器
    this.autoSaveTimeouts[key] = setTimeout(async () => {
      try {
        await this.saveDraft(userId, draft);
        console.log('Auto-saved draft');
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
      delete this.autoSaveTimeouts[key];
    }, delay);
  }

  // 取消自动保存
  cancelAutoSave(userId: string): void {
    const key = `${userId}_autosave`;
    if (this.autoSaveTimeouts[key]) {
      clearTimeout(this.autoSaveTimeouts[key]);
      delete this.autoSaveTimeouts[key];
    }
  }
}

export const draftService = new DraftService();
