import { toast } from "@backpackapp-io/react-native-toast";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import SuperTokens from "supertokens-react-native";
import SessionManager from "../auth/sessionManager";

export const useSessionManager = () => {
  const [isSessionValid, setIsSessionValid] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    const sessionManager = SessionManager.getInstance();
    sessionManager.setRouter(router);

    // Check initial session state
    const checkInitialSession = async () => {
      try {
        const sessionExists = await SuperTokens.doesSessionExist();
        setIsSessionValid(sessionExists);

        if (sessionExists) {
          // Start monitoring session
          sessionManager.startSessionMonitoring();
        }
      } catch (error) {
        console.error("Error checking initial session:", error);
        setIsSessionValid(false);
      }
    };

    checkInitialSession();
  }, [router]);

  const refreshSession = async (): Promise<boolean> => {
    try {
      const sessionManager = SessionManager.getInstance();
      const refreshed = await sessionManager.checkAndRefreshSession();
      setIsSessionValid(refreshed);
      return refreshed;
    } catch (error) {
      console.error("Error refreshing session:", error);
      setIsSessionValid(false);
      return false;
    }
  };

  const handleSessionExpired = () => {
    setIsSessionValid(false);
    toast.error("Your session has expired. Please sign in again.", {
      duration: 3000,
    });
    router.dismissAll();
    router.replace("/auth");
  };

  return {
    isSessionValid,
    refreshSession,
    handleSessionExpired,
  };
};

// Hook for components that need to validate session before critical operations
export const useSessionValidation = () => {
  const { isSessionValid, refreshSession } = useSessionManager();

  const validateAndExecute = async (operation: () => Promise<any> | any) => {
    try {
      // Check if session is valid
      if (isSessionValid === false) {
        throw new Error("Session invalid");
      }

      // If session state is unknown, try to refresh
      if (isSessionValid === null) {
        const refreshed = await refreshSession();
        if (!refreshed) {
          throw new Error("Session refresh failed");
        }
      }

      // Execute the operation
      return await operation();
    } catch (error) {
      console.error("Session validation failed:", error);
      throw error;
    }
  };

  return {
    validateAndExecute,
    isSessionValid,
  };
};
