import SessionManager from "@/utils/auth/sessionManager";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { AppState, AppStateStatus } from "react-native";
import SuperTokens from "supertokens-react-native";

interface SessionMonitorProps {
  children: React.ReactNode;
}

export const SessionMonitor: React.FC<SessionMonitorProps> = ({ children }) => {
  const router = useRouter();

  useEffect(() => {
    const sessionManager = SessionManager.getInstance();
    sessionManager.setRouter(router);

    // Check session when app becomes active
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      if (nextAppState === "active") {
        console.log("App became active, checking session...");
        try {
          const sessionExists = await SuperTokens.doesSessionExist();
          if (!sessionExists) {
            console.log("No session found, redirecting to auth");
            router.dismissAll();
            router.replace("/auth");
          } else {
            console.log("Session exists, refreshing if needed");
            await sessionManager.checkAndRefreshSession();
          }
        } catch (error) {
          console.error("Error checking session on app state change:", error);
        }
      }
    };

    // Subscribe to app state changes
    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );

    // Initial session check
    const initialCheck = async () => {
      try {
        const sessionExists = await SuperTokens.doesSessionExist();
        if (sessionExists) {
          sessionManager.startSessionMonitoring();
        }
      } catch (error) {
        console.error("Error during initial session check:", error);
      }
    };

    initialCheck();

    return () => {
      subscription?.remove();
    };
  }, [router]);

  return <>{children}</>;
};

export default SessionMonitor;
