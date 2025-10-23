import { Request, Response, NextFunction } from "express";
import AppError from "../utils/appError";
import User, { IUser } from "../models/user.model";
import catchAsync from "../utils/catchAsync";
import { isTokenBlacklisted } from "../utils/tokenBlacklist";
import {
  generateAccessToken,
  Payload,
  verifyAccessToken,
  verifyRefreshToken,
} from "../utils/generateToken";

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

interface JwtPayload {
  id: string;
  role?: string;
}

// // Protect routes with Access Token
// export const protect = catchAsync(
//   async (req: Request, res: Response, next: NextFunction) => {
//     let token: string | undefined;

//     if (req.headers.authorization?.startsWith("Bearer ")) {
//       token = req.headers.authorization.split(" ")[1];
//     }

//     if (!token) {
//       return next(new AppError("You are not logged in! Please log in.", 401));
//     }

//     if (await isTokenBlacklisted(token)) {
//       return next(
//         new AppError("Token has been invalidated. Please login again.", 401)
//       );
//     }

//     let decoded: JwtPayload;
//     try {
//       decoded = jwt.verify(
//         token,
//         process.env.JWT_ACCESS_SECRET as string
//       ) as JwtPayload;
//     } catch (err) {
//       return next(new AppError("Invalid or expired token", 401));
//     }

//     const currentUser: IUser | null = await User.findById(decoded.id);
//     if (!currentUser) {
//       return next(
//         new AppError("The user belonging to this token no longer exists.", 401)
//       );
//     }

//     req.user = currentUser;
//     next();
//   }
// );

// // Restrict by role
// export const restrictTo = (...roles: string[]) => {
//   return (req: Request, res: Response, next: NextFunction) => {
//     if (!req.user || !roles.includes(req.user.role)) {
//       return next(
//         new AppError("You do not have permission to perform this action", 403)
//       );
//     }
//     next();
//   };
// };

// //refesh token validation middleware
// export const refreshAccessToken = catchAsync(
//   async (req: Request, res: Response, next: NextFunction) => {
//     const refreshToken = req.cookies?.refreshToken;
//     if (!refreshToken) {
//       return next(new AppError("No refresh token provided", 401));
//     }

//     try {
//       const decoded = jwt.verify(
//         refreshToken,
//         process.env.JWT_REFRESH_SECRET as string
//       ) as JwtPayload;

//       const user = await User.findById(decoded.id);
//       if (!user) {
//         return next(new AppError("User not found", 401));
//       }

//       // Issue new access token
//       const newAccessToken = jwt.sign(
//         { id: user._id, role: user.role },
//         process.env.JWT_ACCESS_SECRET as string,
//         { expiresIn: "15m" }
//       );

//       res.json({ accessToken: newAccessToken });
//     } catch (err) {
//       return next(new AppError("Invalid or expired refresh token", 403));
//     }
//   }
// );
// ====================== PROTECT (ACCESS TOKEN) ======================
export const protect = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    let token: string | undefined;

    if (req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(new AppError("You are not logged in! Please log in.", 401));
    }

    if (await isTokenBlacklisted(token)) {
      return next(
        new AppError("Token has been invalidated. Please login again.", 401)
      );
    }

    let decoded: Payload;
    try {
      decoded = verifyAccessToken(token) as Payload;
    } catch {
      return next(new AppError("Invalid or expired token", 401));
    }

    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return next(
        new AppError("The user belonging to this token no longer exists.", 401)
      );
    }

    req.user = currentUser;
    next();
  }
);

// ====================== RESTRICT BY ROLE ======================
export const restrictTo = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action", 403)
      );
    }
    next();
  };
};

// ====================== REFRESH ACCESS TOKEN ======================
export const refreshAccessToken = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) {
      return next(new AppError("No refresh token provided", 401));
    }

    try {
      const decoded = verifyRefreshToken(refreshToken) as Payload;

      const user = await User.findById(decoded.id);
      if (!user) {
        return next(new AppError("User not found", 401));
      }

      // Optional: rotate refresh token (invalidate old one + issue new one)
      const newAccessToken = generateAccessToken({
        id: user._id.toString(),
        role: user.role,
      });

      res.json({ accessToken: newAccessToken });
    } catch {
      return next(new AppError("Invalid or expired refresh token", 403));
    }
  }
);
