// 错误日志查看屏幕 - 用于实时查看和分析错误
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Share,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { errorLogger, ErrorLog } from '../utils/errorLogger';
import { networkMonitor } from '../utils/networkMonitor';
import { COLORS, FONT_SIZES, SPACING } from '../constants';

export const ErrorLogScreen: React.FC = () => {
  const [logs, setLogs] = useState<ErrorLog[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedLog, setExpandedLog] = useState<string | null>(null);

  useEffect(() => {
    loadLogs();
    
    // 每5秒自动刷新
    const interval = setInterval(loadLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadLogs = async () => {
    try {
      const errorLogs = await errorLogger.getLogs();
      const errorStats = errorLogger.getErrorStats();
      setLogs(errorLogs);
      setStats(errorStats);
    } catch (error) {
      console.error('Failed to load error logs:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLogs();
    await networkMonitor.logNetworkInfo();
    setRefreshing(false);
  };

  const handleClearLogs = () => {
    Alert.alert(
      '清除错误日志',
      '确定要清除所有错误日志吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            await errorLogger.clearLogs();
            setLogs([]);
            setStats(null);
          },
        },
      ]
    );
  };

  const handleExportLogs = async () => {
    try {
      const logData = await errorLogger.exportLogs();
      await Share.share({
        message: logData,
        title: '错误日志导出',
      });
    } catch (error) {
      Alert.alert('导出失败', '无法导出错误日志');
    }
  };

  const handleLogPress = (logId: string) => {
    setExpandedLog(expandedLog === logId ? null : logId);
  };

  const renderLogItem = (log: ErrorLog) => {
    const isExpanded = expandedLog === log.id;
    const isRecent = new Date(log.timestamp) > new Date(Date.now() - 60 * 60 * 1000);

    return (
      <TouchableOpacity
        key={log.id}
        style={[styles.logItem, isRecent && styles.recentLogItem]}
        onPress={() => handleLogPress(log.id)}
      >
        <View style={styles.logHeader}>
          <View style={styles.logInfo}>
            <Text style={styles.errorName}>{log.error.name}</Text>
            <Text style={styles.timestamp}>
              {new Date(log.timestamp).toLocaleString()}
            </Text>
          </View>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={COLORS.text.secondary}
          />
        </View>

        <Text style={styles.errorMessage} numberOfLines={isExpanded ? undefined : 2}>
          {log.error.message}
        </Text>

        {isExpanded && (
          <View style={styles.expandedContent}>
            <View style={styles.contextSection}>
              <Text style={styles.sectionTitle}>上下文信息:</Text>
              <Text style={styles.contextText}>
                屏幕: {log.context.screen || '未知'}
              </Text>
              <Text style={styles.contextText}>
                操作: {log.context.action || '未知'}
              </Text>
              <Text style={styles.contextText}>
                平台: {log.deviceInfo.platform} {log.deviceInfo.version}
              </Text>
            </View>

            {log.error.stack && (
              <View style={styles.stackSection}>
                <Text style={styles.sectionTitle}>堆栈跟踪:</Text>
                <ScrollView style={styles.stackTrace} horizontal>
                  <Text style={styles.stackText}>{log.error.stack}</Text>
                </ScrollView>
              </View>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderStats = () => {
    if (!stats) return null;

    return (
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>错误统计</Text>
        <View style={styles.statsRow}>
          <Text style={styles.statLabel}>总错误数: </Text>
          <Text style={styles.statValue}>{stats.total}</Text>
        </View>
        <View style={styles.statsRow}>
          <Text style={styles.statLabel}>最近1小时: </Text>
          <Text style={styles.statValue}>{stats.recent.length}</Text>
        </View>
        
        {Object.keys(stats.byType).length > 0 && (
          <View style={styles.errorTypes}>
            <Text style={styles.sectionTitle}>错误类型分布:</Text>
            {Object.entries(stats.byType).map(([type, count]) => (
              <View key={type} style={styles.statsRow}>
                <Text style={styles.statLabel}>{type}: </Text>
                <Text style={styles.statValue}>{String(count)}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>错误日志监控</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={handleExportLogs} style={styles.headerButton}>
            <Ionicons name="share-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleClearLogs} style={styles.headerButton}>
            <Ionicons name="trash-outline" size={24} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {renderStats()}

        <View style={styles.logsSection}>
          <Text style={styles.sectionTitle}>
            错误日志 ({logs.length})
          </Text>
          
          {logs.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-circle" size={48} color={COLORS.success} />
              <Text style={styles.emptyText}>暂无错误日志</Text>
              <Text style={styles.emptySubtext}>应用运行正常</Text>
            </View>
          ) : (
            logs.map(renderLogItem)
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  headerButtons: {
    flexDirection: 'row',
  },
  headerButton: {
    marginLeft: SPACING.md,
    padding: SPACING.xs,
  },
  content: {
    flex: 1,
  },
  statsContainer: {
    margin: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.background.secondary,
    borderRadius: 8,
  },
  statsTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
  },
  statValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  errorTypes: {
    marginTop: SPACING.sm,
  },
  logsSection: {
    margin: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.sm,
  },
  logItem: {
    backgroundColor: COLORS.background.secondary,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  recentLogItem: {
    borderLeftColor: COLORS.warning,
    backgroundColor: '#FFF9E6',
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  logInfo: {
    flex: 1,
  },
  errorName: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.error,
  },
  timestamp: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginTop: 2,
  },
  errorMessage: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.primary,
    lineHeight: 20,
  },
  expandedContent: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  contextSection: {
    marginBottom: SPACING.md,
  },
  contextText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    marginBottom: 2,
  },
  stackSection: {
    marginBottom: SPACING.md,
  },
  stackTrace: {
    maxHeight: 150,
    backgroundColor: '#f5f5f5',
    padding: SPACING.sm,
    borderRadius: 4,
  },
  stackText: {
    fontSize: FONT_SIZES.xs,
    fontFamily: 'monospace',
    color: COLORS.text.primary,
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
  },
});
