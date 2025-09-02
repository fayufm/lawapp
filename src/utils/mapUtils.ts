import { Alert, Linking, Platform } from 'react-native';

interface MapApp {
  name: string;
  scheme: string;
  urlTemplate: string;
  icon: string;
}

// 常用地图应用配置
const MAP_APPS: MapApp[] = [
  {
    name: '高德地图',
    scheme: 'iosamap://',
    urlTemplate: Platform.OS === 'ios' 
      ? 'iosamap://search?query={query}' 
      : 'amapuri://route/plan/?sourceApplication=lawapp&dname={query}&dev=0',
    icon: 'map-outline'
  },
  {
    name: '百度地图',
    scheme: 'baidumap://',
    urlTemplate: Platform.OS === 'ios'
      ? 'baidumap://map/search?query={query}'
      : 'intent://map/search?query={query}#Intent;scheme=bdapp;package=com.baidu.BaiduMap;end',
    icon: 'map-outline'
  },
  {
    name: '腾讯地图',
    scheme: 'qqmap://',
    urlTemplate: 'qqmap://map/search?query={query}',
    icon: 'map-outline'
  },
  {
    name: 'Google Maps',
    scheme: 'comgooglemaps://',
    urlTemplate: Platform.OS === 'ios'
      ? 'comgooglemaps://?q={query}'
      : 'geo:0,0?q={query}',
    icon: 'map-outline'
  },
  {
    name: 'Apple Maps',
    scheme: 'maps://',
    urlTemplate: 'maps://?q={query}',
    icon: 'map-outline'
  }
];

/**
 * 检查指定地图应用是否已安装
 */
async function checkMapAppInstalled(app: MapApp): Promise<boolean> {
  try {
    const canOpen = await Linking.canOpenURL(app.scheme);
    return canOpen;
  } catch (error) {
    console.warn(`检查地图应用 ${app.name} 失败:`, error);
    return false;
  }
}

/**
 * 获取已安装的地图应用列表
 */
export async function getInstalledMapApps(): Promise<MapApp[]> {
  const installedApps: MapApp[] = [];
  
  for (const app of MAP_APPS) {
    const isInstalled = await checkMapAppInstalled(app);
    if (isInstalled) {
      installedApps.push(app);
    }
  }
  
  return installedApps;
}

/**
 * 使用指定地图应用打开位置
 */
export async function openLocationInMapApp(app: MapApp, query: string): Promise<boolean> {
  try {
    const url = app.urlTemplate.replace('{query}', encodeURIComponent(query));
    const canOpen = await Linking.canOpenURL(url);
    
    if (canOpen) {
      await Linking.openURL(url);
      return true;
    } else {
      throw new Error(`无法打开 ${app.name}`);
    }
  } catch (error) {
    console.error(`打开地图应用 ${app.name} 失败:`, error);
    return false;
  }
}

/**
 * 使用系统默认地图应用打开位置
 */
export async function openLocationInDefaultMap(query: string): Promise<boolean> {
  try {
    let url: string;
    
    if (Platform.OS === 'ios') {
      // iOS 优先使用 Apple Maps
      url = `maps://?q=${encodeURIComponent(query)}`;
    } else {
      // Android 使用 geo URI
      url = `geo:0,0?q=${encodeURIComponent(query)}`;
    }
    
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
      return true;
    } else {
      // 回退到网页版地图
      const webUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
      await Linking.openURL(webUrl);
      return true;
    }
  } catch (error) {
    console.error('打开默认地图应用失败:', error);
    return false;
  }
}

/**
 * 显示地图应用选择器并打开位置
 */
export async function openLocationWithAppSelector(query: string): Promise<void> {
  try {
    const installedApps = await getInstalledMapApps();
    
    if (installedApps.length === 0) {
      // 没有安装任何地图应用，使用默认方式
      Alert.alert(
        '提示',
        '未检测到地图应用，将使用系统默认方式打开',
        [
          { text: '取消', style: 'cancel' },
          { 
            text: '打开', 
            onPress: async () => {
              const success = await openLocationInDefaultMap(query);
              if (!success) {
                Alert.alert('错误', '无法打开地图');
              }
            }
          }
        ]
      );
      return;
    }
    
    if (installedApps.length === 1) {
      // 只有一个地图应用，直接打开
      const success = await openLocationInMapApp(installedApps[0], query);
      if (!success) {
        Alert.alert('错误', '无法打开地图应用');
      }
      return;
    }
    
    // 多个地图应用，让用户选择
    const buttons = [
      ...installedApps.map(app => ({
        text: app.name,
        onPress: async () => {
          const success = await openLocationInMapApp(app, query);
          if (!success) {
            Alert.alert('错误', `无法打开 ${app.name}`);
          }
        }
      })),
      { text: '取消', style: 'cancel' as const }
    ];
    
    Alert.alert(
      '选择地图应用',
      '请选择要使用的地图应用',
      buttons
    );
    
  } catch (error) {
    console.error('打开地图应用选择器失败:', error);
    Alert.alert('错误', '无法打开地图');
  }
}

/**
 * 快速打开位置（优先使用高德地图，其次使用默认地图）
 */
export async function openLocationQuick(query: string): Promise<void> {
  try {
    // 优先尝试高德地图
    const amap = MAP_APPS.find(app => app.name === '高德地图');
    if (amap) {
      const amapInstalled = await checkMapAppInstalled(amap);
      if (amapInstalled) {
        const success = await openLocationInMapApp(amap, query);
        if (success) return;
      }
    }
    
    // 回退到默认地图
    const success = await openLocationInDefaultMap(query);
    if (!success) {
      Alert.alert('错误', '无法打开地图');
    }
  } catch (error) {
    console.error('快速打开地图失败:', error);
    Alert.alert('错误', '无法打开地图');
  }
}
