import SuperTokens from "supertokens-react-native";
import { apiClient } from "../client";

//signout
export const signOut = async () => {
  try {
    // First try to sign out from the backend
    const { data } = await apiClient.post("/auth/signout");

    // Then clear the local SuperTokens session
    await SuperTokens.signOut();

    return data;
  } catch (error) {
    // Even if backend signout fails, clear local session
    console.error("Error during signout:", error);
    await SuperTokens.signOut();

    // Return a success status to allow UI to proceed with logout
    return { status: "OK" };
  }
};
