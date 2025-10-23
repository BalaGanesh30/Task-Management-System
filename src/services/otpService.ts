import crypto from "crypto";
import { redisClient } from "../config/redisClient";

const OTP_EXPIRY = 300; // 5 minutes in seconds
const MAX_ATTEMPTS = 3;

// -----------------
// Types & Interfaces
// -----------------
export interface OTPResult {
  success: boolean;
  message: string;
}

export interface OTPStatus {
  exists: boolean;
  attempts?: number;
  expiresIn?: number;
  maxAttempts?: number;
  message?: string;
}

// -----------------
// Helpers
// -----------------
const generateOTP = (): string => crypto.randomInt(100000, 999999).toString();

// -----------------
// Services
// -----------------

// Generate and store OTP
export const generateAndStoreOTP = async (email: string): Promise<string> => {
  const otp = generateOTP();
  const otpKey = `otp:${email}`;
  const attemptKey = `otp_attempts:${email}`;

  try {
    await redisClient.set(otpKey, otp, { EX: OTP_EXPIRY });
    await redisClient.set(attemptKey, 0, { EX: OTP_EXPIRY });
    return otp;
  } catch (error) {
    console.error("Error storing OTP:", error);
    throw new Error("Failed to generate OTP");
  }
};

// Verify OTP
export const verifyOTP = async (
  email: string,
  userOTP: string
): Promise<OTPResult> => {
  const otpKey = `otp:${email}`;
  const attemptKey = `otp_attempts:${email}`;

  try {
    const storedOTP = await redisClient.get(otpKey);
    if (!storedOTP) {
      return { success: false, message: "OTP expired or not found" };
    }

    const attempts = parseInt((await redisClient.get(attemptKey)) || "0", 10);
    if (attempts >= MAX_ATTEMPTS) {
      await invalidateOTP(email);
      return { success: false, message: "Too many attempts. OTP invalidated" };
    }

    await redisClient.incr(attemptKey);

    if (storedOTP !== userOTP) {
      const remainingAttempts = MAX_ATTEMPTS - (attempts + 1);
      return {
        success: false,
        message: `Invalid OTP. ${remainingAttempts} attempts remaining`,
      };
    }

    await invalidateOTP(email);
    return { success: true, message: "OTP verified successfully" };
  } catch (error) {
    console.error("Error verifying OTP:", error);
    throw new Error("Failed to verify OTP");
  }
};

// Invalidate OTP
export const invalidateOTP = async (email: string): Promise<void> => {
  const otpKey = `otp:${email}`;
  const attemptKey = `otp_attempts:${email}`;

  try {
    await Promise.all([redisClient.del(otpKey), redisClient.del(attemptKey)]);
  } catch (error) {
    console.error("Error invalidating OTP:", error);
  }
};

// Check OTP status
export const checkOTPStatus = async (email: string): Promise<OTPStatus> => {
  const otpKey = `otp:${email}`;
  const attemptKey = `otp_attempts:${email}`;

  try {
    const [otpExists, attempts, ttl] = await Promise.all([
      redisClient.exists(otpKey),
      redisClient.get(attemptKey),
      redisClient.ttl(otpKey),
    ]);

    if (!otpExists) {
      return { exists: false, message: "No OTP found" };
    }

    return {
      exists: true,
      attempts: parseInt(attempts || "0", 10),
      expiresIn: ttl,
      maxAttempts: MAX_ATTEMPTS,
    };
  } catch (error) {
    console.error("Error checking OTP status:", error);
    throw new Error("Failed to check OTP status");
  }
};

// Resend OTP
// Resend OTP
export const resendOTP = async (email: string): Promise<string> => {
  const otpKey = `otp:${email}`;

  try {
    const existingOTP = await redisClient.get(otpKey);

    if (existingOTP) {
      // OTP still valid in Redis → reuse it
      return existingOTP;
    }

    // OTP expired → generate a new one
    return generateAndStoreOTP(email);
  } catch (error) {
    console.error("Error resending OTP:", error);
    throw new Error("Failed to resend OTP");
  }
};

// -----------------
// Export Service
// -----------------
// export default {
//   generateAndStoreOTP,
//   verifyOTP,
//   invalidateOTP,
//   checkOTPStatus,
//   resendOTP,
// };
