// // utils/tokenBlacklist.ts
// const blacklistedTokens = new Set<string>();

// export const addTokenToBlacklist = (token: string) => {
//   blacklistedTokens.add(token);
// };

// export const isTokenBlacklisted = (token: string) => {
//   return blacklistedTokens.has(token);
// };

import { redisClient } from "../config/redisClient";

// Add token to blacklist with expiration
export const addTokenToBlacklist = async (
  token: string,
  expiresInSeconds: number
) => {
  await redisClient.set(token, "blacklisted", {
    EX: expiresInSeconds,
  });
};

// Check if token is blacklisted
export const isTokenBlacklisted = async (token: string) => {
  const result = await redisClient.get(token);
  return result === "blacklisted";
};
