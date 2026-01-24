import handleApiCall from "@/utils/api/apiHandler";
import { getDashboardData } from "@/utils/api/calls";
import { DashboardDataApiResponse } from "@/utils/types/dashboard";
import SuperTokens from "supertokens-react-native";
import { create } from "zustand";

interface DashboardState {
  dashboardData: DashboardDataApiResponse | null;
  isLoading: boolean;
  error: Error | null;
  fetchDashboard: () => Promise<void>;
}

const useDashboardStore = create<DashboardState>((set) => ({
  dashboardData: null,
  isLoading: false,
  error: null,
  fetchDashboard: async () => {
    set({ isLoading: true, error: null });

    // Check session before making API call
    try {
      const sessionExists = await SuperTokens.doesSessionExist();
      if (!sessionExists) {
        set({
          error: new Error("Session expired"),
          isLoading: false,
        });
        return;
      }
    } catch (sessionError) {
      set({
        error: new Error("Session validation failed"),
        isLoading: false,
      });
      return;
    }

    handleApiCall(getDashboardData, [], {
      onSuccess: (responseData) => {
        set({ dashboardData: responseData.data, isLoading: false });
      },
      onError: (errorCode, errorMessage) => {
        set({
          error: new Error(errorMessage || errorCode),
          isLoading: false,
        });
      },
      handleSessionExpiry: true,
    });
  },
}));

export default useDashboardStore;
