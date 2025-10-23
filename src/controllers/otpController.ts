import { NextFunction, Request, Response } from "express";
import * as otpService from "../services/otpService";
import { sendOTPEmail } from "../utils/emailService";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/appError";

// ------------------
// Generate OTP
// ------------------
export const generateOTP = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body as { email: string };
    if (!email) {
      throw new AppError("Email is required", 400);
    }

    const otp = await otpService.generateAndStoreOTP(email);

    await sendOTPEmail(email, otp);

    res.status(200).json({
      success: true,
      message: "OTP generated successfully",
      otp, // remove in production
    });
  }
);

// ------------------
// Verify OTP
// ------------------
export const verifyOTP = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp } = req.body as { email: string; otp: string };
    if (!email || !otp) {
      throw new AppError("Email and OTP are required", 400);
    }

    const result = await otpService.verifyOTP(email, otp);
    res.status(result.success ? 200 : 400).json(result);
  }
);

// ------------------
// Check OTP Status
// ------------------
export const checkOTPStatus = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.query as { email?: string };
    if (!email) {
      throw new AppError("Email is required", 400);
    }

    const result = await otpService.checkOTPStatus(email);
    res.status(200).json(result);
  }
);

// ------------------
// Resend OTP
// ------------------
export const resendOTP = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body as { email: string };
    if (!email) {
      throw new AppError("Email is required", 400);
    }

    const otp = await otpService.resendOTP(email);

    await sendOTPEmail(email, otp);

    res.status(200).json({
      success: true,
      message: "OTP resent successfully",
      otp, // remove in production
    });
  }
);
