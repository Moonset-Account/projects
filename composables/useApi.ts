export function useApiFetch<T>(url: string, options: any = {}) {
  const config = useRuntimeConfig();
  
  return useFetch<T>(url, {
    baseURL: config.public.apiBase || '/api',
    ...options,
    async onRequest({ request, options }) {
      options.headers = options.headers || {};
    },
    async onResponse({ response }) {
      if (response._data && !response._data.success) {
        throw createError({
          statusCode: response.status,
          statusMessage: response._data.message || 'Request failed',
        });
      }
    },
  });
}

export async function useApiPost<T>(url: string, body: any) {
  const config = useRuntimeConfig();
  
  const response = await $fetch<T>(url, {
    baseURL: config.public.apiBase || '/api',
    method: 'POST',
    body,
  });
  
  return response as any;
}

export async function useApiPut<T>(url: string, body: any) {
  const config = useRuntimeConfig();
  
  const response = await $fetch<T>(url, {
    baseURL: config.public.apiBase || '/api',
    method: 'PUT',
    body,
  });
  
  return response as any;
}

export async function useApiDelete<T>(url: string) {
  const config = useRuntimeConfig();
  
  const response = await $fetch<T>(url, {
    baseURL: config.public.apiBase || '/api',
    method: 'DELETE',
  });
  
  return response as any;
}
