import handleApiCall from "@/utils/api/apiHandler";
import SuperTokens from "supertokens-react-native";
import { create } from "zustand";
import { getUserProfile } from "../api/calls";
import { User } from "../types/user";

const useUserStore = create<{
  userProfile: User | null; // Replace 'any' with your actual user profile type
  isLoading: boolean;
  error: Error | null;
  fetchUserProfile: () => Promise<void>;
}>((set) => ({
  userProfile: null,
  isLoading: false,
  error: null,
  fetchUserProfile: async () => {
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

    handleApiCall(getUserProfile, [], {
      onSuccess: (responseData) => {
        set({ userProfile: responseData, isLoading: false, error: null });
      },
      onError: (errorCode, errorMessage) => {
        set({
          error: new Error(errorMessage || errorCode),
          isLoading: false,
        });
      },
      setLoading: (loading) => set({ isLoading: loading }),
      handleSessionExpiry: true,
    });
  },
}));

export default useUserStore;
