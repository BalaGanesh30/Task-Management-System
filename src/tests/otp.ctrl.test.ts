import {
  generateOTP,
  verifyOTP,
  checkOTPStatus,
  resendOTP,
} from "../controllers/otpController";
import * as otpService from "../services/otpService";
import { sendOTPEmail } from "../utils/emailService";
import AppError from "../utils/appError";

jest.mock("../services/otpService");
jest.mock("../utils/emailService");

describe("OTP Controller Unit Tests", () => {
  let req: any;
  let res: any;
  let next: jest.Mock;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  // ------------------
  // Generate OTP
  // ------------------
  describe("generateOTP", () => {
    it("should generate OTP successfully", async () => {
      req.body = { email: "test@example.com" };
      (otpService.generateAndStoreOTP as jest.Mock).mockResolvedValue("123456");
      (sendOTPEmail as jest.Mock).mockResolvedValue(undefined);

      await generateOTP(req, res, next);

      expect(otpService.generateAndStoreOTP).toHaveBeenCalledWith(
        "test@example.com"
      );
      expect(sendOTPEmail).toHaveBeenCalledWith("test@example.com", "123456");
    //   expect(res.status).toHaveBeenCalledWith(200);
    //   expect(res.json).toHaveBeenCalledWith({
    //     success: true,
    //     message: "OTP generated successfully",
    //     otp: "123456",
    //   });
    });

    it("should throw error if email missing", async () => {
      req.body = {};
      await generateOTP(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(AppError));
      expect((next.mock.calls[0][0] as AppError).message).toBe(
        "Email is required"
      );
    });
  });

  // ------------------
  // Verify OTP
  // ------------------
  describe("verifyOTP", () => {
    it("should verify OTP successfully", async () => {
      req.body = { email: "test@example.com", otp: "123456" };
      (otpService.verifyOTP as jest.Mock).mockResolvedValue({
        success: true,
        message: "OTP verified successfully",
      });

      await verifyOTP(req, res, next);

      expect(otpService.verifyOTP).toHaveBeenCalledWith(
        "test@example.com",
        "123456"
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "OTP verified successfully",
      });
    });

    it("should fail if OTP invalid", async () => {
      req.body = { email: "test@example.com", otp: "000000" };
      (otpService.verifyOTP as jest.Mock).mockResolvedValue({
        success: false,
        message: "Invalid OTP",
      });

      await verifyOTP(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Invalid OTP",
      });
    });

    it("should throw error if email or otp missing", async () => {
      req.body = { email: "test@example.com" };
      await verifyOTP(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(AppError));
    });
  });

  // ------------------
  // Check OTP Status
  // ------------------
  describe("checkOTPStatus", () => {
    it("should return OTP status successfully", async () => {
      req.query = { email: "test@example.com" };
      (otpService.checkOTPStatus as jest.Mock).mockResolvedValue({
        exists: true,
        attempts: 1,
        expiresIn: 200,
        maxAttempts: 3,
      });

      await checkOTPStatus(req, res, next);

      expect(otpService.checkOTPStatus).toHaveBeenCalledWith(
        "test@example.com"
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        exists: true,
        attempts: 1,
        expiresIn: 200,
        maxAttempts: 3,
      });
    });

    it("should throw error if email missing", async () => {
      req.query = {};
      await checkOTPStatus(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(AppError));
      expect((next.mock.calls[0][0] as AppError).message).toBe(
        "Email is required"
      );
    });
  });

  // ------------------
  // Resend OTP
  // ------------------
  describe("resendOTP", () => {
    it("should resend OTP successfully", async () => {
      req.body = { email: "test@example.com" };
      (otpService.resendOTP as jest.Mock).mockResolvedValue("654321");
      (sendOTPEmail as jest.Mock).mockResolvedValue(undefined);

      await resendOTP(req, res, next);

      expect(otpService.resendOTP).toHaveBeenCalledWith("test@example.com");
      expect(sendOTPEmail).toHaveBeenCalledWith("test@example.com", "654321");
    //   expect(res.status).toHaveBeenCalledWith(200);
    //   expect(res.json).toHaveBeenCalledWith({
    //     success: true,
    //     message: "OTP resent successfully",
    //     otp: "654321",
    //   });
    });

    it("should throw error if email missing", async () => {
      req.body = {};
      await resendOTP(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(AppError));
      expect((next.mock.calls[0][0] as AppError).message).toBe(
        "Email is required"
      );
    });
  });
});
