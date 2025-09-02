// 内存泄漏修复工具

import { useEffect, useRef, useCallback } from 'react';

/**
 * 检查组件是否仍然挂载的Hook
 */
export const useIsMounted = (): (() => boolean) => {
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return useCallback(() => isMountedRef.current, []);
};

/**
 * 安全的异步状态更新Hook
 */
export const useSafeAsyncState = <T>(initialState: T) => {
  const [state, setState] = useState<T>(initialState);
  const isMounted = useIsMounted();

  const setSafeState = useCallback((newState: T | ((prevState: T) => T)) => {
    if (isMounted()) {
      setState(newState);
    }
  }, [isMounted]);

  return [state, setSafeState] as const;
};

/**
 * 安全的异步操作Hook
 */
export const useSafeAsync = <T>(
  asyncFunction: () => Promise<T>,
  dependencies: React.DependencyList = []
) => {
  const [data, setData] = useSafeAsyncState<T | null>(null);
  const [loading, setLoading] = useSafeAsyncState(false);
  const [error, setError] = useSafeAsyncState<string | null>(null);
  const isMounted = useIsMounted();

  const execute = useCallback(async () => {
    if (!isMounted()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await asyncFunction();
      if (isMounted()) {
        setData(result);
      }
    } catch (err) {
      if (isMounted()) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    } finally {
      if (isMounted()) {
        setLoading(false);
      }
    }
  }, [asyncFunction, isMounted, setData, setError, setLoading]);

  useEffect(() => {
    execute();
  }, dependencies);

  return { data, loading, error, execute };
};

/**
 * 清理定时器的Hook
 */
export const useTimeout = (callback: () => void, delay: number | null) => {
  const savedCallback = useRef(callback);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay !== null) {
      timeoutRef.current = setTimeout(() => savedCallback.current(), delay);
      
      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }
  }, [delay]);

  const clear = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  return clear;
};

/**
 * 清理间隔定时器的Hook
 */
export const useInterval = (callback: () => void, delay: number | null) => {
  const savedCallback = useRef(callback);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay !== null) {
      intervalRef.current = setInterval(() => savedCallback.current(), delay);
      
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [delay]);

  const clear = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  return clear;
};
