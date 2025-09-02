// 网络状态监控和连接诊断
import NetInfo from '@react-native-community/netinfo';
import { Platform } from 'react-native';
import { errorLogger } from './errorLogger';

export interface NetworkState {
  isConnected: boolean;
  connectionType: string;
  isInternetReachable: boolean | null;
  details: any;
}

class NetworkMonitor {
  private static instance: NetworkMonitor;
  private currentState: NetworkState | null = null;
  private listeners: ((state: NetworkState) => void)[] = [];

  static getInstance(): NetworkMonitor {
    if (!NetworkMonitor.instance) {
      NetworkMonitor.instance = new NetworkMonitor();
    }
    return NetworkMonitor.instance;
  }

  async initialize(): Promise<void> {
    try {
      // 获取初始网络状态
      const state = await NetInfo.fetch();
      this.updateState(state);

      // 监听网络状态变化
      NetInfo.addEventListener(this.handleNetworkChange);

      console.log('🌐 Network Monitor initialized');
      console.log('Current network state:', this.currentState);
    } catch (error) {
      console.error('❌ Failed to initialize network monitor:', error);
      errorLogger.logError(error as Error, {
        action: 'network_monitor_init',
        screen: 'app_startup'
      });
    }
  }

  private handleNetworkChange = (state: any) => {
    this.updateState(state);
    
    // 通知所有监听器
    this.listeners.forEach(listener => {
      if (this.currentState) {
        listener(this.currentState);
      }
    });

    // 记录网络状态变化
    console.log('🔄 Network state changed:', this.currentState);
  };

  private updateState(netInfoState: any): void {
    this.currentState = {
      isConnected: netInfoState.isConnected ?? false,
      connectionType: netInfoState.type || 'unknown',
      isInternetReachable: netInfoState.isInternetReachable,
      details: netInfoState.details
    };
  }

  getCurrentState(): NetworkState | null {
    return this.currentState;
  }

  addListener(listener: (state: NetworkState) => void): () => void {
    this.listeners.push(listener);
    
    // 返回取消监听的函数
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  async diagnoseConnection(): Promise<{
    status: 'healthy' | 'warning' | 'error';
    issues: string[];
    recommendations: string[];
  }> {
    const issues: string[] = [];
    const recommendations: string[] = [];

    try {
      const state = await NetInfo.fetch();
      
      if (!state.isConnected) {
        issues.push('设备未连接到网络');
        recommendations.push('检查WiFi或移动数据连接');
      }

      if (state.isInternetReachable === false) {
        issues.push('无法访问互联网');
        recommendations.push('检查网络设置或联系网络提供商');
      }

      if (state.type === 'cellular' && state.details?.cellularGeneration === '2g') {
        issues.push('网络速度较慢（2G网络）');
        recommendations.push('尝试连接到WiFi或移动到信号更好的区域');
      }

      // 测试关键服务连接
      const testResults = await this.testKeyServices();
      issues.push(...testResults.issues);
      recommendations.push(...testResults.recommendations);

      const status = issues.length === 0 ? 'healthy' : 
                    issues.length <= 2 ? 'warning' : 'error';

      return { status, issues, recommendations };
    } catch (error) {
      console.error('❌ Network diagnosis failed:', error);
      return {
        status: 'error',
        issues: ['网络诊断失败'],
        recommendations: ['重启应用或检查网络设置']
      };
    }
  }

  private async testKeyServices(): Promise<{
    issues: string[];
    recommendations: string[];
  }> {
    const issues: string[] = [];
    const recommendations: string[] = [];

    const services = [
      { name: 'Google Maps', url: 'https://maps.googleapis.com' },
      { name: 'Expo CDN', url: 'https://exp.host' },
      { name: 'General Internet', url: 'https://www.google.com' }
    ];

    for (const service of services) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(service.url, {
          method: 'HEAD',
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          issues.push(`${service.name} 服务不可用`);
          recommendations.push(`检查 ${service.name} 服务状态`);
        }
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          issues.push(`${service.name} 连接超时`);
          recommendations.push('检查网络速度或稍后重试');
        } else {
          issues.push(`无法连接到 ${service.name}`);
          recommendations.push(`检查防火墙或代理设置`);
        }
      }
    }

    return { issues, recommendations };
  }

  async logNetworkInfo(): Promise<void> {
    const state = this.getCurrentState();
    const diagnosis = await this.diagnoseConnection();

    console.group('🌐 NETWORK DIAGNOSTIC REPORT');
    console.log('📱 Platform:', Platform.OS);
    console.log('🔗 Connected:', state?.isConnected);
    console.log('🌍 Internet Reachable:', state?.isInternetReachable);
    console.log('📡 Connection Type:', state?.connectionType);
    console.log('📊 Status:', diagnosis.status);
    
    if (diagnosis.issues.length > 0) {
      console.log('⚠️ Issues:');
      diagnosis.issues.forEach(issue => console.log(`  - ${issue}`));
    }
    
    if (diagnosis.recommendations.length > 0) {
      console.log('💡 Recommendations:');
      diagnosis.recommendations.forEach(rec => console.log(`  - ${rec}`));
    }
    
    console.groupEnd();
  }
}

export const networkMonitor = NetworkMonitor.getInstance();
