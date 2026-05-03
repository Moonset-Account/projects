'use client';

import { useState, useEffect, useCallback } from 'react';

interface UseFetchOptions {
  autoFetch?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

interface UseFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  fetch: (url?: string, options?: RequestInit) => Promise<void>;
  refetch: () => Promise<void>;
}

export function useFetch<T = any>(
  initialUrl?: string,
  options: UseFetchOptions = {}
): UseFetchResult<T> {
  const { autoFetch = true, onSuccess, onError } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUrl, setLastUrl] = useState<string | undefined>(initialUrl);

  const fetchData = useCallback(
    async (url?: string, fetchOptions?: RequestInit) => {
      const targetUrl = url || lastUrl;
      if (!targetUrl) return;

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(targetUrl, fetchOptions);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || '请求失败');
        }

        setData(result.data);
        onSuccess?.(result.data);
      } catch (err: any) {
        const errorMessage = err.message || '获取数据失败';
        setError(errorMessage);
        onError?.(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [lastUrl, onSuccess, onError]
  );

  const refetch = useCallback(() => {
    return fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (autoFetch && initialUrl) {
      fetchData(initialUrl);
    }
  }, []);

  return {
    data,
    loading,
    error,
    fetch: fetchData,
    refetch,
  };
}

interface UseMutationOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

interface UseMutationResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  mutate: (body?: any, options?: RequestInit) => Promise<void>;
}

export function useMutation<T = any>(
  url: string,
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST',
  options: UseMutationOptions = {}
): UseMutationResult<T> {
  const { onSuccess, onError } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = async (body?: any, fetchOptions?: RequestInit) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...fetchOptions?.headers,
        },
        body: body ? JSON.stringify(body) : undefined,
        ...fetchOptions,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || '请求失败');
      }

      setData(result.data);
      onSuccess?.(result.data);
    } catch (err: any) {
      const errorMessage = err.message || '操作失败';
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    data,
    loading,
    error,
    mutate,
  };
}
