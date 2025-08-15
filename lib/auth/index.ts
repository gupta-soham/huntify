// User authentication utilities
export {
    getCurrentUser,
    createOrUpdateUser,
    syncUserData,
    requireAuth,
    getCurrentUserId,
    userExists,
} from "./user";

// Error handling utilities
export {
    AuthenticationError,
    AuthorizationError,
    requireAuth as requireAuthId,
    withAuthCheck,
    withAuthAndErrorHandling,
    isAuthorized,
    requireAuthorization,
    handleAuthError,
} from "./error-handling";

// Re-export existing auth validation utilities
export {
    validateClerkConfig,
    isClerkPublishableKeyValid,
    isClerkSecretKeyValid,
    getClerkConfigErrorMessage,
} from "../auth-validation";