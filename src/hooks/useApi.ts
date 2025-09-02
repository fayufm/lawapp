import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../contexts/ToastContext';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface UseApiOptions {
  immediate?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  showToast?: boolean;
}

export const useApi = <T>(
  apiCall: () => Promise<T>,
  options: UseApiOptions = {}
) => {
  const { immediate = true, onSuccess, onError, showToast = true } = options;
  const { showToast: toast } = useToast();
  
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const result = await apiCall();
      setState({ data: result, loading: false, error: null });
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '请求失败';
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      
      if (showToast) {
        toast(errorMessage, 'error');
      }
      
      if (onError) {
        onError(errorMessage);
      }
      
      throw error;
    }
  }, [apiCall, onSuccess, onError, showToast, toast]);

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  return {
    ...state,
    execute,
    reset,
  };
};
