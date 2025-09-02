import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/common/Card';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../constants';
import { draftService } from '../services/draftService';
import { PostDraft } from '../types';

interface CreatePostScreenProps {
  navigation: any;
  route: {
    params: {
      communityType: 'lawyer' | 'client' | 'common';
    };
  };
}

export default function CreatePostScreen({ navigation, route }: CreatePostScreenProps) {
  const { user } = useAuth();
  const { communityType } = route.params;
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [showDrafts, setShowDrafts] = useState(false);
  const [userDrafts, setUserDrafts] = useState<PostDraft[]>([]);

  useEffect(() => {
    loadUserDrafts();
    return () => {
      // 组件卸载时取消自动保存
      if (user) {
        draftService.cancelAutoSave(user.id);
      }
    };
  }, []);

  useEffect(() => {
    // 自动保存草稿
    if (user && (title.trim() || content.trim())) {
      const draft: PostDraft = {
        title,
        content,
        tags,
        attachments: [],
        communityType,
      };
      draftService.autoSaveDraft(user.id, draft);
    }
  }, [title, content, tags]);

  const loadUserDrafts = async () => {
    if (!user) return;
    try {
      const drafts = await draftService.getUserDrafts(user.id);
      setUserDrafts(drafts);
    } catch (error) {
      console.error('Load drafts error:', error);
    }
  };

  const handleSaveDraft = async () => {
    if (!user || (!title.trim() && !content.trim())) {
      Alert.alert('提示', '请至少填写标题或内容');
      return;
    }

    try {
      const draft: PostDraft = {
        title,
        content,
        tags,
        attachments: [],
        communityType,
      };
      
      await draftService.saveDraft(user.id, draft);
      Alert.alert('成功', '草稿已保存');
      await loadUserDrafts();
    } catch (error) {
      Alert.alert('错误', '保存草稿失败');
    }
  };

  const handleLoadDraft = (draft: PostDraft) => {
    setTitle(draft.title);
    setContent(draft.content);
    setTags(draft.tags || []);
    setShowDrafts(false);
  };

  const handleDeleteDraft = async (draftId: string) => {
    try {
      await draftService.deleteDraft(draftId);
      await loadUserDrafts();
    } catch (error) {
      Alert.alert('错误', '删除草稿失败');
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('提示', '请填写标题和内容');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // 发布成功后清理自动保存的草稿
      if (user) {
        draftService.cancelAutoSave(user.id);
      }
      
      Alert.alert('成功', '帖子发布成功！', [
        {
          text: '确定',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert('错误', '发布失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCommunityName = () => {
    switch (communityType) {
      case 'lawyer':
        return '律师社区';
      case 'client':
        return '用户社区';
      case 'common':
        return '共同社区';
      default:
        return '社区';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>发布到{getCommunityName()}</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.draftButton}
            onPress={() => setShowDrafts(true)}
          >
            <Ionicons name="document-text-outline" size={20} color={COLORS.text.secondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveDraft}
          >
            <Text style={styles.saveButtonText}>保存</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.submitButton, (!title.trim() || !content.trim() || isSubmitting) && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={!title.trim() || !content.trim() || isSubmitting}
          >
            <Text style={[styles.submitButtonText, (!title.trim() || !content.trim() || isSubmitting) && styles.submitButtonTextDisabled]}>
              {isSubmitting ? '发布中...' : '发布'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <Card style={styles.formCard}>
          <View style={styles.authorInfo}>
            <View style={styles.avatar}>
              <Ionicons 
                name={user?.userType === 'lawyer' ? 'briefcase' : 'person'} 
                size={20} 
                color={COLORS.text.secondary} 
              />
            </View>
            <View>
              <Text style={styles.authorName}>{user?.name}</Text>
              <Text style={styles.authorType}>
                {user?.userType === 'lawyer' ? '律师' : '用户'}
              </Text>
            </View>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.label}>标题</Text>
            <TextInput
              style={styles.titleInput}
              value={title}
              onChangeText={setTitle}
              placeholder="请输入帖子标题..."
              placeholderTextColor={COLORS.text.secondary}
              maxLength={100}
            />
            <Text style={styles.charCount}>{title.length}/100</Text>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.label}>内容</Text>
            <TextInput
              style={styles.contentInput}
              value={content}
              onChangeText={setContent}
              placeholder="分享你的想法、经验或问题..."
              placeholderTextColor={COLORS.text.secondary}
              multiline
              numberOfLines={10}
              textAlignVertical="top"
              maxLength={2000}
            />
            <Text style={styles.charCount}>{content.length}/2000</Text>
          </View>

          <View style={styles.tagsSection}>
            <Text style={styles.label}>标签</Text>
            <View style={styles.tagsContainer}>
              {['劳动法', '合同纠纷', '房产法', '知识产权', '婚姻家庭', '刑事辩护'].map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[styles.tagItem, tags.includes(tag) && styles.tagItemSelected]}
                  onPress={() => {
                    if (tags.includes(tag)) {
                      setTags(tags.filter(t => t !== tag));
                    } else {
                      setTags([...tags, tag]);
                    }
                  }}
                >
                  <Text style={[styles.tagText, tags.includes(tag) && styles.tagTextSelected]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.guidelines}>
            <Text style={styles.guidelinesTitle}>发布指南</Text>
            <Text style={styles.guidelinesText}>
              • 请确保内容真实、准确，避免误导他人{'\n'}
              • 尊重他人观点，文明讨论{'\n'}
              • 不发布违法、有害或不当内容{'\n'}
              • 保护个人隐私，避免泄露敏感信息
            </Text>
          </View>
        </Card>
      </ScrollView>

      {/* 草稿列表模态框 */}
      <Modal
        visible={showDrafts}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDrafts(false)}
      >
        <View style={styles.draftModal}>
          <View style={styles.draftHeader}>
            <TouchableOpacity onPress={() => setShowDrafts(false)}>
              <Ionicons name="close" size={24} color={COLORS.text.primary} />
            </TouchableOpacity>
            <Text style={styles.draftTitle}>我的草稿</Text>
            <View style={{ width: 24 }} />
          </View>
          
          <ScrollView style={styles.draftList}>
            {userDrafts.length === 0 ? (
              <Text style={styles.noDraftsText}>暂无草稿</Text>
            ) : (
              userDrafts.map((draft: any) => (
                <TouchableOpacity
                  key={draft.id}
                  style={styles.draftItem}
                  onPress={() => handleLoadDraft(draft)}
                >
                  <View style={styles.draftContent}>
                    <Text style={styles.draftItemTitle} numberOfLines={1}>
                      {draft.title || '无标题'}
                    </Text>
                    <Text style={styles.draftItemContent} numberOfLines={2}>
                      {draft.content || '无内容'}
                    </Text>
                    <Text style={styles.draftItemTime}>
                      {new Date(draft.updatedAt).toLocaleString('zh-CN')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.deleteDraftButton}
                    onPress={() => handleDeleteDraft(draft.id)}
                  >
                    <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </Modal>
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
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    flex: 1,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  draftButton: {
    padding: SPACING.sm,
    marginRight: SPACING.xs,
  },
  saveButton: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    marginRight: SPACING.xs,
  },
  saveButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.background.secondary,
  },
  submitButtonText: {
    color: COLORS.background.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  submitButtonTextDisabled: {
    color: COLORS.text.disabled,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  formCard: {
    marginBottom: SPACING.lg,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  authorName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  authorType: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
  },
  inputSection: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: COLORS.border.light,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    backgroundColor: COLORS.background.primary,
  },
  contentInput: {
    borderWidth: 1,
    borderColor: COLORS.border.light,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    backgroundColor: COLORS.background.primary,
    minHeight: 150,
  },
  charCount: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  guidelines: {
    backgroundColor: COLORS.background.secondary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  guidelinesTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  guidelinesText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    lineHeight: 18,
  },
  tagsSection: {
    marginBottom: SPACING.lg,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  tagItem: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.background.secondary,
    borderWidth: 1,
    borderColor: COLORS.border.light,
  },
  tagItemSelected: {
    backgroundColor: COLORS.primary + '20',
    borderColor: COLORS.primary,
  },
  tagText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
  },
  tagTextSelected: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  draftModal: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  draftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  draftTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  draftList: {
    flex: 1,
    padding: SPACING.lg,
  },
  noDraftsText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
  draftItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.background.secondary,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
  },
  draftContent: {
    flex: 1,
  },
  draftItemTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: SPACING.xs,
  },
  draftItemContent: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginBottom: SPACING.xs,
  },
  draftItemTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text.secondary,
  },
  deleteDraftButton: {
    padding: SPACING.sm,
  },
});
