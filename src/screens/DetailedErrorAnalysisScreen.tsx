/**
 * 详细错误分析屏幕 - 提供深度的 IOException 错误信息
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Share,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING } from '../constants';
import { advancedErrorTracker } from '../utils/advancedErrorTracker';
import { detailedDiagnostics } from '../utils/detailedDiagnostics';

interface ErrorAnalysisScreenProps {
  navigation: any;
}

export default function DetailedErrorAnalysisScreen({ navigation }: ErrorAnalysisScreenProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorHistory, setErrorHistory] = useState<any[]>([]);
  const [diagnosticResults, setDiagnosticResults] = useState<any[]>([]);
  const [ioExceptions, setIOExceptions] = useState<any[]>([]);

  useEffect(() => {
    loadErrorData();
  }, []);

  const loadErrorData = async () => {
    try {
      setIsLoading(true);
      
      // 获取错误历史
      const history = advancedErrorTracker.getErrorHistory();
      setErrorHistory(history);
      
      // 获取 IOException 历史
      const ioErrors = advancedErrorTracker.getIOExceptionHistory();
      setIOExceptions(ioErrors);
      
      // 获取诊断结果
      const diagnostics = detailedDiagnostics.getResults();
      setDiagnosticResults(diagnostics);
      
    } catch (error) {
      console.error('加载错误数据失败:', error);
      Alert.alert('错误', '加载错误数据失败');
    } finally {
      setIsLoading(false);
    }
  };

  const runDetailedDiagnostics = async () => {
    try {
      setIsLoading(true);
      Alert.alert('诊断开始', '正在运行详细诊断，请稍候...');
      
      const results = await detailedDiagnostics.runCompleteDiagnostics();
      setDiagnosticResults(results);
      
      const criticalCount = results.filter(r => r.severity === 'critical').length;
      Alert.alert(
        '诊断完成', 
        `发现 ${results.length} 个问题，其中 ${criticalCount} 个严重问题`
      );
      
    } catch (error) {
      console.error('诊断失败:', error);
      Alert.alert('错误', '诊断过程中发生错误');
    } finally {
      setIsLoading(false);
    }
  };

  const exportErrorReport = async () => {
    try {
      const report = await advancedErrorTracker.exportErrorReport();
      const diagnosticReport = await detailedDiagnostics.exportDiagnosticReport();
      
      const fullReport = `# IOException 详细分析报告
      
## 错误追踪报告
${report}

## 诊断报告
${diagnosticReport}

---
生成时间: ${new Date().toLocaleString()}
`;
      
      await Share.share({
        message: fullReport,
        title: 'IOException 分析报告'
      });
      
    } catch (error) {
      console.error('导出报告失败:', error);
      Alert.alert('错误', '导出报告失败');
    }
  };

  const clearAllData = () => {
    Alert.alert(
      '确认清理',
      '确定要清理所有错误数据吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: () => {
            advancedErrorTracker.clearHistory();
            setErrorHistory([]);
            setIOExceptions([]);
            setDiagnosticResults([]);
            Alert.alert('成功', '所有错误数据已清理');
          }
        }
      ]
    );
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#FF4444';
      case 'high': return '#FF8800';
      case 'medium': return '#FFBB00';
      case 'low': return '#00AA00';
      default: return COLORS.textSecondary;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return 'alert-circle';
      case 'high': return 'warning';
      case 'medium': return 'information-circle';
      case 'low': return 'checkmark-circle';
      default: return 'help-circle';
    }
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={loadErrorData} />
      }
    >
      {/* 标题栏 */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>详细错误分析</Text>
        <TouchableOpacity style={styles.exportButton} onPress={exportErrorReport}>
          <Ionicons name="share-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* 操作按钮 */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.primaryButton]}
          onPress={runDetailedDiagnostics}
          disabled={isLoading}
        >
          <Ionicons name="search" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>运行诊断</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={clearAllData}
        >
          <Ionicons name="trash-outline" size={20} color={COLORS.primary} />
          <Text style={[styles.actionButtonText, { color: COLORS.primary }]}>清理数据</Text>
        </TouchableOpacity>
      </View>

      {/* IOException 统计 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>IOException 统计</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{ioExceptions.length}</Text>
            <Text style={styles.statLabel}>IOException 总数</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{errorHistory.length}</Text>
            <Text style={styles.statLabel}>总错误数</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {diagnosticResults.filter(r => r.severity === 'critical').length}
            </Text>
            <Text style={styles.statLabel}>严重问题</Text>
          </View>
        </View>
      </View>

      {/* 最近的 IOException */}
      {ioExceptions.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>最近的 IOException</Text>
          {ioExceptions.slice(0, 3).map((error, index) => (
            <View key={error.id} style={styles.errorItem}>
              <View style={styles.errorHeader}>
                <Ionicons name="bug" size={20} color="#FF4444" />
                <Text style={styles.errorTime}>
                  {new Date(error.timestamp).toLocaleString()}
                </Text>
              </View>
              <Text style={styles.errorMessage}>{error.error.message}</Text>
              {error.context.screen && (
                <Text style={styles.errorContext}>屏幕: {error.context.screen}</Text>
              )}
              {error.callStack.length > 0 && (
                <Text style={styles.errorStack}>
                  调用栈: {error.callStack[0]}
                </Text>
              )}
            </View>
          ))}
        </View>
      )}

      {/* 诊断结果 */}
      {diagnosticResults.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>诊断结果</Text>
          {diagnosticResults.slice(0, 10).map((result, index) => (
            <View key={index} style={styles.diagnosticItem}>
              <View style={styles.diagnosticHeader}>
                <Ionicons 
                  name={getSeverityIcon(result.severity)} 
                  size={20} 
                  color={getSeverityColor(result.severity)} 
                />
                <Text style={styles.diagnosticCategory}>{result.category}</Text>
                <Text style={[styles.severityBadge, { backgroundColor: getSeverityColor(result.severity) }]}>
                  {result.severity}
                </Text>
              </View>
              <Text style={styles.diagnosticFinding}>{result.finding}</Text>
              {result.recommendation && (
                <Text style={styles.diagnosticRecommendation}>
                  💡 {result.recommendation}
                </Text>
              )}
            </View>
          ))}
        </View>
      )}

      {/* 实时监控状态 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>监控状态</Text>
        <View style={styles.monitoringStatus}>
          <View style={styles.statusItem}>
            <View style={[styles.statusIndicator, { backgroundColor: '#00AA00' }]} />
            <Text style={styles.statusText}>高级错误追踪: 活跃</Text>
          </View>
          <View style={styles.statusItem}>
            <View style={[styles.statusIndicator, { backgroundColor: '#00AA00' }]} />
            <Text style={styles.statusText}>详细诊断: 就绪</Text>
          </View>
          <View style={styles.statusItem}>
            <View style={[styles.statusIndicator, { backgroundColor: '#FFBB00' }]} />
            <Text style={styles.statusText}>IOException 拦截: 激活</Text>
          </View>
        </View>
      </View>

      {/* 使用说明 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>使用说明</Text>
        <Text style={styles.instructionText}>
          • 运行诊断：深度分析当前系统状态，查找 IOException 根源{'\n'}
          • 导出报告：生成详细的错误分析报告，可分享给技术支持{'\n'}
          • 清理数据：清除所有错误历史记录，重新开始监控{'\n'}
          • 下拉刷新：更新最新的错误数据和诊断结果
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: SPACING.xs,
  },
  title: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  exportButton: {
    padding: SPACING.xs,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
    gap: SPACING.xs,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  secondaryButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  actionButtonText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
    color: COLORS.white,
  },
  section: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    padding: SPACING.md,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  errorItem: {
    backgroundColor: COLORS.background,
    padding: SPACING.sm,
    borderRadius: 6,
    marginBottom: SPACING.xs,
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  errorTime: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  errorMessage: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  errorContext: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  errorStack: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    fontFamily: 'monospace',
  },
  diagnosticItem: {
    backgroundColor: COLORS.background,
    padding: SPACING.sm,
    borderRadius: 6,
    marginBottom: SPACING.xs,
  },
  diagnosticHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  diagnosticCategory: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
    color: COLORS.text,
    marginLeft: SPACING.xs,
    flex: 1,
  },
  severityBadge: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: FONTS.sizes.xs,
    color: COLORS.white,
    fontWeight: FONTS.weights.bold,
    textAlign: 'center',
    minWidth: 60,
  },
  diagnosticFinding: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  diagnosticRecommendation: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.primary,
    fontStyle: 'italic',
  },
  monitoringStatus: {
    gap: SPACING.sm,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.sm,
  },
  statusText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.text,
  },
  instructionText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
