import { ENV } from "@/constants/variables";
import { toast } from "@backpackapp-io/react-native-toast";
import { Router } from "expo-router";
import SuperTokens from "supertokens-react-native";
import { apiClient } from "../api/client";

class SessionManager {
  private static instance: SessionManager;
  private router: Router | null = null;
  private isRefreshing = false;
  private isHandlingSessionExpired = false;
  private failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (error?: any) => void;
  }> = [];

  private constructor() {
    this.setupInterceptors();
  }

  public static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  public setRouter(router: Router) {
    this.router = router;
  }

  private setupInterceptors() {
    // Add request interceptor to ensure we have valid session
    apiClient.interceptors.request.use(
      async (config) => {
        try {
          // Check if session exists and is valid
          const sessionExists = await SuperTokens.doesSessionExist();

          if (!sessionExists) {
            throw new Error("No session exists");
          }

          // Let SuperTokens handle adding the auth headers
          return config;
        } catch (error) {
          console.error("Session check failed in request interceptor:", error);
          this.handleSessionExpired();
          return Promise.reject(error);
        }
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle 401 errors and refresh tokens
    apiClient.interceptors.response.use(
      (response) => {
        return response;
      },
      async (error) => {
        const originalRequest = error.config;

        // If error is 401 and we haven't already tried to refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // If we're already refreshing, queue this request
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then(() => {
                return apiClient(originalRequest);
              })
              .catch((err) => {
                return Promise.reject(err);
              });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            // Try to refresh the session
            const refreshed = await this.refreshSession();

            if (refreshed) {
              // Process the failed queue
              this.processQueue(null);
              // Retry the original request
              return apiClient(originalRequest);
            } else {
              // Refresh failed, handle session expired
              this.processQueue(error);
              this.handleSessionExpired();
              return Promise.reject(error);
            }
          } catch (refreshError) {
            this.processQueue(refreshError);
            this.handleSessionExpired();
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private processQueue(error: any) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });

    this.failedQueue = [];
  }

  private async refreshSession(): Promise<boolean> {
    try {
      console.log("Attempting to refresh session...");

      // Use SuperTokens refresh session method
      const sessionExists = await SuperTokens.doesSessionExist();

      if (!sessionExists) {
        console.log("No session exists, cannot refresh");
        return false;
      }

      // Try to refresh by making a request to the refresh endpoint
      // SuperTokens should automatically handle this with its interceptors
      const response = await fetch(
        ENV.AUTH_APP_DOMAIN + "/auth/session/refresh",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200) {
        console.log("Session refreshed successfully");
        return true;
      } else {
        console.log("Session refresh failed with status:", response.status);
        return false;
      }
    } catch (error) {
      console.error("Error during session refresh:", error);
      return false;
    }
  }

  private handleSessionExpired() {
    if (this.isHandlingSessionExpired) {
      return;
    }
    this.isHandlingSessionExpired = true;
    console.log("Session expired, redirecting to auth...");

    // Clear any stored session data
    SuperTokens.signOut();

    // Show user-friendly message
    toast.error("Your session has expired. Please sign in again.", {
      duration: 3000,
    });

    // Redirect to auth page
    if (this.router) {
      this.router.replace("/auth");
    }
  }

  // Method to proactively check and refresh session
  public async checkAndRefreshSession(): Promise<boolean> {
    try {
      const sessionExists = await SuperTokens.doesSessionExist();

      if (!sessionExists) {
        this.handleSessionExpired();
        return false;
      }

      // Check if session is close to expiry (you can implement this based on your backend)
      // For now, we'll assume session is valid if it exists
      return true;
    } catch (error) {
      console.error("Error checking session:", error);
      return false;
    }
  }

  // Initialize SuperTokens with proper configuration
  public static initSuperTokens() {
    SuperTokens.init({
      apiDomain: ENV.AUTH_APP_DOMAIN,
      sessionTokenBackendDomain: ENV.AUTH_APP_DOMAIN,
    });

    // Add the interceptors to the API client
    SuperTokens.addAxiosInterceptors(apiClient);
  }

  // Method to start background session monitoring
  public startSessionMonitoring() {
    // Check session every 5 minutes
    setInterval(async () => {
      await this.checkAndRefreshSession();
    }, 5 * 60 * 1000); // 5 minutes
  }
}

export default SessionManager;
