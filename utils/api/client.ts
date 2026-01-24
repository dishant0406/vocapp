import { ENV } from "@/constants/variables";
import axios from "axios";

export const apiClient = axios.create({
  baseURL: ENV.AUTH_APP_DOMAIN,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000, // 1 minute timeout
  withCredentials: true, // Important for SuperTokens cookie handling
});

// Add response interceptor for better error handling
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Log the error for debugging
    if (error.response) {
      console.error("API Response Error:", {
        status: error.response.status,
        data: error.response.data,
        url: error.config?.url,
      });
    } else if (error.request) {
      console.error("API Request Error:", error.request);
    } else {
      console.error("API Error:", error.message);
    }

    return Promise.reject(error);
  }
);
