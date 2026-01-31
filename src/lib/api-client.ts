import { client } from "@/api/client.gen";
import { getToken } from "@/stores/auth-store";

// Add axios interceptor to include auth token in all requests
client.instance.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Re-export the configured client
export { client };

// Re-export all SDK functions - they now use the client with auth interceptor
export * from "@/api/sdk.gen";
export * from "@/api/types.gen";
