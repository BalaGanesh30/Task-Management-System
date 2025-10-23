import jwt, { SignOptions, JwtPayload } from "jsonwebtoken";
import AppError from "./appError"; // your custom error class

export interface Payload {
  id: string;
  role?: string;
}

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!ACCESS_SECRET || !REFRESH_SECRET) {
  throw new Error("JWT secrets are not defined in environment variables");
}

// ---------------------------
// Generate Access Token (short-lived)
// ---------------------------
export const generateAccessToken = (payload: Payload): string => {
  try {
    const options: SignOptions = {
      expiresIn: (process.env.JWT_ACCESS_EXPIRE || "15m") as `${number}${
        | "s"
        | "m"
        | "h"
        | "d"
        | "w"}`,
    };
    return jwt.sign(payload, ACCESS_SECRET, options);
  } catch (err) {
    throw new AppError("Failed to generate access token", 500);
  }
};

// ---------------------------
// Generate Refresh Token (long-lived)
// ---------------------------
export const generateRefreshToken = (payload: Payload): string => {
  try {
    const options: SignOptions = {
      expiresIn: (process.env.JWT_REFRESH_EXPIRE || "7d") as `${number}${
        | "s"
        | "m"
        | "h"
        | "d"
        | "w"}`,
    };
    return jwt.sign(payload, REFRESH_SECRET, options);
  } catch (err) {
    throw new AppError("Failed to generate refresh token", 500);
  }
};

// ---------------------------
// Verify Access Token
// ---------------------------
export const verifyAccessToken = (token: string): JwtPayload | string => {
  try {
    return jwt.verify(token, ACCESS_SECRET);
  } catch (err: any) {
    if (err.name === "TokenExpiredError") {
      throw new AppError("Access token expired", 401);
    }
    if (err.name === "JsonWebTokenError") {
      throw new AppError("Invalid access token", 401);
    }
    throw new AppError("Failed to verify access token", 500);
  }
};

// ---------------------------
// Verify Refresh Token
// ---------------------------
export const verifyRefreshToken = (token: string): JwtPayload | string => {
  try {
    return jwt.verify(token, REFRESH_SECRET);
  } catch (err: any) {
    if (err.name === "TokenExpiredError") {
      throw new AppError("Refresh token expired", 401);
    }
    if (err.name === "JsonWebTokenError") {
      throw new AppError("Invalid refresh token", 401);
    }
    throw new AppError("Failed to verify refresh token", 500);
  }
};
