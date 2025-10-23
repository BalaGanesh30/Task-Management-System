import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import catchAsync from "../utils/catchAsync";
import * as authService from "../services/auth.service";
import AppError from "../utils/appError";
import { IUser } from "../models/user.model";
import { addTokenToBlacklist } from "../utils/tokenBlacklist";
// import {
//   verifyRefreshToken,
//   generateAccessToken,
// } from "../utils/generateToken";

const sanitizeUser = (user: IUser) => {
  const { password, ...userData } = user.toObject();
  return userData;
};

// Refresh token cookie config
const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// ---------------------------
// Signup
// ---------------------------
export const signup = catchAsync(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await authService.registerUser(
    req.body
  );

  res.cookie("refreshToken", refreshToken, refreshCookieOptions);

  res.status(201).json({
    status: "success",
    accessToken,
    data: { user: sanitizeUser(user) },
  });
});

// ---------------------------
// Login
// ---------------------------
export const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await authService.loginUser(
    email,
    password
  );

  res.cookie("refreshToken", refreshToken, refreshCookieOptions);

  res.status(200).json({
    status: "success",
    accessToken,
    data: { user: sanitizeUser(user) },
  });
});

// ---------------------------
// Logout
// ---------------------------
// export const logout = catchAsync(async (req: Request, res: Response) => {
//   const refreshToken = req.cookies?.refreshToken;
//   if (refreshToken) {
//     const decoded: any = jwt.decode(refreshToken);
//     if (decoded?.exp) {
//       const expiresInSeconds = decoded.exp - Math.floor(Date.now() / 1000);
//       await addTokenToBlacklist(refreshToken, expiresInSeconds);
//     }
//   }

//   res.clearCookie("refreshToken");
//   res
//     .status(200)
//     .json({ status: "success", message: "Logged out successfully" });
// });
export const logout = catchAsync(async (req: Request, res: Response) => {
  // Get access token from header or cookie
  let accessToken: string | undefined;
  if (req.headers.authorization?.startsWith("Bearer ")) {
    accessToken = req.headers.authorization.split(" ")[1];
  } else if (req.cookies?.accessToken) {
    accessToken = req.cookies.accessToken;
  }

  // Get refresh token from cookie
  const refreshToken = req.cookies?.refreshToken;

  // Blacklist access token (optional, short-lived)
  if (accessToken) {
    const decoded: any = jwt.decode(accessToken);
    if (decoded?.exp) {
      const expiresInSeconds = decoded.exp - Math.floor(Date.now() / 1000);
      await addTokenToBlacklist(accessToken, expiresInSeconds);
    }
  }

  // Blacklist refresh token (required)
  if (refreshToken) {
    const decoded: any = jwt.decode(refreshToken);
    if (decoded?.exp) {
      const expiresInSeconds = decoded.exp - Math.floor(Date.now() / 1000);
      await addTokenToBlacklist(refreshToken, expiresInSeconds);
    }
  }

  // Clear cookies
  res.clearCookie("refreshToken");
  res.clearCookie("accessToken");

  res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
});

// ---------------------------
// Refresh Access Token
// ---------------------------
// export const refreshAccessToken = catchAsync(
//   async (req: Request, res: Response, next: NextFunction) => {
//     const refreshToken = req.cookies?.refreshToken;
//     if (!refreshToken) {
//       return next(new AppError("No refresh token provided", 401));
//     }

//     try {
//       const decoded: any = verifyRefreshToken(refreshToken);

//       const newAccessToken = generateAccessToken({
//         id: decoded.id,
//         role: decoded.role,
//       });

//       res.json({ status: "success", accessToken: newAccessToken });
//     } catch {
//       return next(new AppError("Invalid or expired refresh token", 403));
//     }
//   }
// );

// ---------------------------
// Get Profile
// ---------------------------
export const getProfile = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Please login to view profile", 401);
  }

  res.status(200).json({
    status: "success",
    data: { user: sanitizeUser(req.user) },
  });
});

// ---------------------------
// Update Password
// ---------------------------
export const updatePassword = catchAsync(
  async (req: Request, res: Response) => {
    const user = req.user as IUser;
    if (!user) throw new AppError("You must be logged in", 401);

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      throw new AppError("Both current and new passwords are required", 400);
    }

    const updatedUser = await authService.updateUserPassword(
      user._id.toString(),
      currentPassword,
      newPassword
    );

    res.status(200).json({
      status: "success",
      message: "Password updated successfully",
      data: { user: sanitizeUser(updatedUser) },
    });
  }
);
