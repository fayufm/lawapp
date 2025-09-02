import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { shouldUseRealLocation, getCurrentConfig } from '../utils/environment';

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface LocationError {
  code: string;
  message: string;
}

export interface UseLocationReturn {
  location: LocationData | null;
  loading: boolean;
  error: LocationError | null;
  requestLocation: () => Promise<void>;
  hasPermission: boolean;
}

export const useLocation = (): UseLocationReturn => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<LocationError | null>(null);
  const [hasPermission, setHasPermission] = useState(false);

  // 检查权限状态
  const checkPermission = async () => {
    try {
      // 先检查位置服务是否可用
      const servicesEnabled = await checkLocationServices();
      if (!servicesEnabled) {
        setHasPermission(false);
        return false;
      }
      
      const { status } = await Location.getForegroundPermissionsAsync();
      setHasPermission(status === 'granted');
      return status === 'granted';
    } catch (err) {
      console.error('Check permission error:', err);
      setHasPermission(false);
      return false;
    }
  };

  // 请求定位权限
  const requestPermission = async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setHasPermission(status === 'granted');
      
      if (status !== 'granted') {
        setError({
          code: 'PERMISSION_DENIED',
          message: '需要位置权限才能搜索附近的律师'
        });
        return false;
      }
      
      return true;
    } catch (err) {
      setError({
        code: 'PERMISSION_ERROR',
        message: '获取位置权限失败'
      });
      console.error('Request permission error:', err);
      return false;
    }
  };

  // 检查位置服务是否可用
  const checkLocationServices = async (): Promise<boolean> => {
    try {
      const enabled = await Location.hasServicesEnabledAsync();
      return enabled;
    } catch (err: any) {
      console.warn('Check location services failed:', err);
      // 如果检查服务可用性就失败，说明设备不支持位置服务
      if (err.message && (err.message.includes('LocationServices.API is not available') || err.message.includes('SERVICE_INVALID'))) {
        return false;
      }
      return false;
    }
  };

  // 获取当前位置
  const getCurrentLocation = async (): Promise<LocationData | null> => {
    try {
      // 首先检查位置服务是否可用
      const servicesEnabled = await checkLocationServices();
      if (!servicesEnabled) {
        throw new Error('LOCATION_SERVICES_DISABLED');
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 15000,
        distanceInterval: 100,
      });

      const locationData: LocationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      // 尝试获取地址信息
      try {
        const reverseGeocode = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        if (reverseGeocode.length > 0) {
          const address = reverseGeocode[0];
          locationData.address = `${address.city || ''}${address.district || ''}${address.street || ''}`;
        }
      } catch (geocodeErr) {
        console.warn('Reverse geocode failed:', geocodeErr);
        // 地址获取失败不影响位置获取
      }

      return locationData;
    } catch (err: any) {
      console.error('Get location error:', err);
      throw err;
    }
  };

  // 主要的请求位置方法
  const requestLocation = async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      // 检查是否应该使用真实位置服务
      const useRealLocation = shouldUseRealLocation();
      const config = getCurrentConfig();
      
      if (!useRealLocation) {
        // 开发环境或模拟器，直接使用默认位置
        setLocation(config.defaultLocation);
        setLoading(false);
        return;
      }

      // 生产环境或真实设备，尝试获取真实位置
      const servicesEnabled = await checkLocationServices();
      if (!servicesEnabled) {
        // 位置服务不可用，使用默认位置
        setLocation(config.defaultLocation);
        setLoading(false);
        return;
      }

      // 检查并请求权限
      const hasPermission = await checkPermission();
      if (!hasPermission) {
        const granted = await requestPermission();
        if (!granted) {
          setLoading(false);
          return;
        }
      }

      // 获取位置
      const locationData = await getCurrentLocation();
      setLocation(locationData);
    } catch (err: any) {
      const config = getCurrentConfig();
      let errorMessage = '获取位置失败';
      let errorCode = 'LOCATION_ERROR';

      if (err.message === 'LOCATION_SERVICES_DISABLED' || err.code === 'E_LOCATION_SERVICES_DISABLED') {
        errorMessage = '请在设置中开启位置服务';
        errorCode = 'SERVICES_DISABLED';
      } else if (err.code === 'E_LOCATION_TIMEOUT') {
        errorMessage = '获取位置超时，请重试';
        errorCode = 'TIMEOUT';
      } else if (err.code === 'E_LOCATION_UNAVAILABLE') {
        errorMessage = '位置服务不可用';
        errorCode = 'UNAVAILABLE';
      } else if (err.message && err.message.includes('API: LocationServices.API is not available')) {
        errorMessage = '设备不支持位置服务，将使用默认位置';
        errorCode = 'API_UNAVAILABLE';
        // 设置默认位置
        setLocation(config.defaultLocation);
      } else if (err.message && err.message.includes('SERVICE_INVALID')) {
        errorMessage = '位置服务暂时不可用，将使用默认位置';
        errorCode = 'SERVICE_INVALID';
        // 设置默认位置
        setLocation(config.defaultLocation);
      }

      setError({
        code: errorCode,
        message: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  // 初始化时检查权限
  useEffect(() => {
    checkPermission();
  }, []);

  return {
    location,
    loading,
    error,
    requestLocation,
    hasPermission,
  };
};
