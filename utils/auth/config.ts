import { ENV } from "@/constants/variables";

export const SuperTokensConfig = {
  apiDomain: ENV.AUTH_APP_DOMAIN,
  apiBasePath: "/auth",
  sessionTokenBackendDomain: ENV.AUTH_APP_DOMAIN,
  sessionScope: ENV.AUTH_APP_DOMAIN,

  // Session refresh configuration
  refreshAPICustomHeaders: {},
  sessionExpiredStatusCode: 401,
  invalidClaimStatusCode: 403,

  // Token refresh settings
  tokenTransferMethod: "cookie" as const,

  // Override default session refresh
  onHandleEvent: (context: any) => {
    if (context.action === "SESSION_CREATED") {
      console.log("SuperTokens: Session created");
    } else if (context.action === "SESSION_ALREADY_EXISTS") {
      console.log("SuperTokens: Session already exists");
    } else if (context.action === "UNAUTHORISED") {
      console.log("SuperTokens: Session expired or unauthorized");
    } else if (context.action === "REFRESH_SESSION") {
      console.log("SuperTokens: Session refreshed");
    }
  },

  // Auto-refresh settings
  autoAddCredentials: true,
  isInServerlessEnv: false,
};

export default SuperTokensConfig;
