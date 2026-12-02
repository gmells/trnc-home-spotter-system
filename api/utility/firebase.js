import { createRemoteJWKSet, jwtVerify } from "jose";
import { errorHandler } from "./error.js";

// Firebase ID tokens are JWTs signed by Google; these are its public keys.
const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

/** Verifies a Firebase ID token for this project and returns its claims (email, name, picture). */
export const verifyGoogleIdToken = async (idToken) => {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw errorHandler(503, "Google sign-in isn't configured (FIREBASE_PROJECT_ID)");
  if (typeof idToken !== "string" || !idToken) throw errorHandler(400, "Missing Google token");
  try {
    const { payload } = await jwtVerify(idToken, JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });
    return payload;
  } catch {
    throw errorHandler(401, "Google sign-in could not be verified");
  }
};
