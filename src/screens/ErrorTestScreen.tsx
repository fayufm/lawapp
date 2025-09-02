// 错误测试屏幕 - 用于测试错误日志系统
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { errorLogger } from '../utils/errorLogger';
import { COLORS, FONT_SIZES, SPACING } from '../constants';

export const ErrorTestScreen: React.FC = () => {
  
  const testJavaScriptError = () => {
    try {
      // 故意抛出一个JavaScript错误
      throw new Error('测试JavaScript错误 - 这是一个模拟的错误');
    } catch (error) {
      errorLogger.logError(error as Error, {
        screen: 'ErrorTestScreen',
        action: 'test_js_error',
      });
      Alert.alert('错误已记录', '已成功记录JavaScript错误到日志系统');
    }
  };

  const testNetworkError = () => {
    const networkError = new Error('网络连接失败');
    networkError.name = 'NetworkError';
    
    errorLogger.logError(networkError, {
      screen: 'ErrorTestScreen',
      action: 'test_network_error',
    });
    Alert.alert('错误已记录', '已成功记录网络错误到日志系统');
  };

  const testIOException = () => {
    const ioError = new Error('Failed to download remote update');
    ioError.name = 'IOException';
    
    errorLogger.logError(ioError, {
      screen: 'ErrorTestScreen',
      action: 'test_io_exception',
    });
    Alert.alert('错误已记录', '已成功记录IO异常到日志系统');
  };

  const testPromiseRejection = () => {
    // 创建一个未处理的Promise rejection
    Promise.reject(new Error('测试Promise Rejection'))
      .catch((error) => {
        errorLogger.logError(error, {
          screen: 'ErrorTestScreen',
          action: 'test_promise_rejection',
        });
        Alert.alert('错误已记录', '已成功记录Promise Rejection到日志系统');
      });
  };

  const testMultipleErrors = () => {
    const errors = [
      { name: 'ValidationError', message: '输入验证失败' },
      { name: 'AuthenticationError', message: '用户认证失败' },
      { name: 'TimeoutError', message: '请求超时' },
    ];

    errors.forEach((errorData, index) => {
      const error = new Error(errorData.message);
      error.name = errorData.name;
      
      setTimeout(() => {
        errorLogger.logError(error, {
          screen: 'ErrorTestScreen',
          action: 'test_multiple_errors',
        });
      }, index * 500); // 间隔500ms记录错误
    });

    Alert.alert('批量错误测试', '正在记录多个错误，请查看错误日志屏幕');
  };

  const clearAllLogs = () => {
    Alert.alert(
      '清除所有日志',
      '确定要清除所有错误日志吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            await errorLogger.clearLogs();
            Alert.alert('成功', '所有错误日志已清除');
          },
        },
      ]
    );
  };

  const viewErrorStats = async () => {
    const stats = errorLogger.getErrorStats();
    const message = `
错误统计信息:
• 总错误数: ${stats.total}
• 最近1小时: ${stats.recent.length}个
• 错误类型: ${Object.keys(stats.byType).length}种

类型分布:
${Object.entries(stats.byType)
  .map(([type, count]) => `• ${type}: ${count}个`)
  .join('\n')}
    `.trim();

    Alert.alert('错误统计', message);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="bug" size={32} color={COLORS.error} />
        <Text style={styles.title}>错误日志测试</Text>
        <Text style={styles.subtitle}>测试各种错误类型的记录功能</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>基础错误测试</Text>
        
        <TouchableOpacity style={styles.testButton} onPress={testJavaScriptError}>
          <Ionicons name="code" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>测试 JavaScript 错误</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.testButton} onPress={testNetworkError}>
          <Ionicons name="wifi-outline" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>测试网络错误</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.testButton} onPress={testIOException}>
          <Ionicons name="download-outline" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>测试 IO 异常</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.testButton} onPress={testPromiseRejection}>
          <Ionicons name="alert-circle-outline" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>测试 Promise Rejection</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>批量测试</Text>
        
        <TouchableOpacity style={[styles.testButton, styles.batchButton]} onPress={testMultipleErrors}>
          <Ionicons name="layers-outline" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>批量错误测试</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>日志管理</Text>
        
        <TouchableOpacity style={[styles.testButton, styles.infoButton]} onPress={viewErrorStats}>
          <Ionicons name="stats-chart" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>查看错误统计</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.testButton, styles.dangerButton]} onPress={clearAllLogs}>
          <Ionicons name="trash" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>清除所有日志</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          💡 提示: 触发错误后，可以在错误日志屏幕查看详细信息
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  header: {
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.background.secondary,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginTop: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text.secondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  section: {
    margin: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: SPACING.md,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.error,
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.sm,
  },
  batchButton: {
    backgroundColor: COLORS.warning,
  },
  infoButton: {
    backgroundColor: COLORS.info,
  },
  dangerButton: {
    backgroundColor: COLORS.error,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    marginLeft: SPACING.sm,
  },
  footer: {
    margin: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.background.secondary,
    borderRadius: 8,
  },
  footerText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
