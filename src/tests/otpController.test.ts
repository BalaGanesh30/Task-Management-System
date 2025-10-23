// import {
//   generateOTP,
//   verifyOTP,
//   checkOTPStatus,
//   resendOTP,
// } from "../controllers/otpController";
// import * as otpService from "../services/otpService";
// import * as emailService from "../utils/emailService";
// import AppError from "../utils/appError";

// // mock dependencies
// jest.mock("../services/otpService");
// jest.mock("../utils/emailService");

// describe("OTP Controller", () => {
//   let req: any;
//   let res: any;
//   let next: any;

//   beforeEach(() => {
//     req = { body: {}, query: {} };
//     res = {
//       status: jest.fn().mockReturnThis(),
//       json: jest.fn(),
//     };
//     next = jest.fn();
//     jest.clearAllMocks();
//   });

//   // ---------------------- generateOTP ----------------------
//   describe("generateOTP", () => {
//     it("should generate OTP and send email", async () => {
//       req.body = { email: "test@example.com" };

//       (otpService.default.generateAndStoreOTP as jest.Mock).mockResolvedValue(
//         "123456"
//       );
//       (emailService.sendOTPEmail as jest.Mock).mockResolvedValue(undefined);

//       await generateOTP(req, res, next);

//       expect(otpService.default.generateAndStoreOTP).toHaveBeenCalledWith(
//         "test@example.com"
//       );
//       expect(emailService.sendOTPEmail).toHaveBeenCalledWith(
//         "test@example.com",
//         "123456"
//       );
//       expect(res.status).toHaveBeenCalledWith(200);
//       expect(res.json).toHaveBeenCalledWith(
//         expect.objectContaining({ success: true, otp: "123456" })
//       );
//     });

//     it("should call next with error if email missing", async () => {
//       req.body = {}; // no email

//       await generateOTP(req, res, next);

//       expect(next).toHaveBeenCalledWith(expect.any(AppError));
//     });
//   });

//   // ---------------------- verifyOTP ----------------------
//   describe("verifyOTP", () => {
//     it("should verify OTP successfully", async () => {
//       req.body = { email: "test@example.com", otp: "123456" };

//       (otpService.default.verifyOTP as jest.Mock).mockResolvedValue(true);

//       await verifyOTP(req, res, next);

//       expect(otpService.default.verifyOTP).toHaveBeenCalledWith(
//         "test@example.com",
//         "123456"
//       );
//       expect(res.status).toHaveBeenCalledWith(200);
//       expect(res.json).toHaveBeenCalledWith(
//         expect.objectContaining({ success: true, verified: true })
//       );
//     });

//     it("should call next with error if email or otp missing", async () => {
//       req.body = { email: "test@example.com" }; // otp missing

//       await verifyOTP(req, res, next);

//       expect(next).toHaveBeenCalledWith(expect.any(AppError));
//     });
//   });

//   // ---------------------- checkOTPStatus ----------------------
//   describe("checkOTPStatus", () => {
//     it("should return OTP status", async () => {
//       req.query = { email: "test@example.com" };

//       (otpService.default.checkOTPStatus as jest.Mock).mockResolvedValue(false);

//       await checkOTPStatus(req, res, next);

//       expect(otpService.default.checkOTPStatus).toHaveBeenCalledWith(
//         "test@example.com"
//       );
//       expect(res.status).toHaveBeenCalledWith(200);
//       expect(res.json).toHaveBeenCalledWith(
//         expect.objectContaining({ success: true, expired: false })
//       );
//     });

//     it("should call next with error if email missing", async () => {
//       req.query = {}; // no email

//       await checkOTPStatus(req, res, next);

//       expect(next).toHaveBeenCalledWith(expect.any(AppError));
//     });
//   });

//   // ---------------------- resendOTP ----------------------
//   describe("resendOTP", () => {
//     it("should generate new OTP and send email", async () => {
//       req.body = { email: "test@example.com" };

//       (otpService.default.resendOTP as jest.Mock).mockResolvedValue("654321");
//       (emailService.sendOTPEmail as jest.Mock).mockResolvedValue(undefined);

//       await resendOTP(req, res, next);

//       expect(otpService.default.resendOTP).toHaveBeenCalledWith(
//         "test@example.com"
//       );
//       expect(emailService.sendOTPEmail).toHaveBeenCalledWith(
//         "test@example.com",
//         "654321"
//       );
//       expect(res.status).toHaveBeenCalledWith(200);
//       expect(res.json).toHaveBeenCalledWith(
//         expect.objectContaining({ success: true, otp: "654321" })
//       );
//     });

//     it("should call next with error if email missing", async () => {
//       req.body = {}; // no email

//       await resendOTP(req, res, next);

//       expect(next).toHaveBeenCalledWith(expect.any(AppError));
//     });
//   });
// });

import {
  generateOTP,
  verifyOTP,
  checkOTPStatus,
  resendOTP,
} from "../controllers/otpController";
import * as otpService from "../services/otpService";
import * as emailService from "../utils/emailService";
import AppError from "../utils/appError";

// mock dependencies
jest.mock("../services/otpService");
jest.mock("../utils/emailService");

describe("OTP Controller", () => {
  let req: any;
  let res: any;
  let next: any;

  beforeEach(() => {
    req = { body: {}, query: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  // ---------------------- generateOTP ----------------------
  describe("generateOTP", () => {
    it("should generate OTP and send email", async () => {
      req.body = { email: "test@example.com" };

      (otpService.generateAndStoreOTP as jest.Mock).mockResolvedValue("123456");
      (emailService.sendOTPEmail as jest.Mock).mockResolvedValue(undefined);

      await generateOTP(req, res, next);

      expect(otpService.generateAndStoreOTP).toHaveBeenCalledWith(
        "test@example.com"
      );
      expect(emailService.sendOTPEmail).toHaveBeenCalledWith(
        "test@example.com",
        "123456"
      );
      expect(res.status).toHaveBeenCalledWith();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "OTP generated successfully",
        otp: "123456",
      });
    });

    it("should call next with error if email missing", async () => {
      req.body = {}; // no email

      await generateOTP(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AppError));
    });
  });

  // ---------------------- verifyOTP ----------------------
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

    it("should return 400 for invalid OTP", async () => {
      req.body = { email: "test@example.com", otp: "wrong" };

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

    it("should call next with error if email or otp missing", async () => {
      req.body = { email: "test@example.com" }; // otp missing

      await verifyOTP(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AppError));
    });
  });

  // ---------------------- checkOTPStatus ----------------------
  describe("checkOTPStatus", () => {
    it("should return OTP status", async () => {
      req.query = { email: "test@example.com" };

      const mockStatus = {
        exists: true,
        attempts: 1,
        expiresIn: 250,
        maxAttempts: 3,
      };
      (otpService.checkOTPStatus as jest.Mock).mockResolvedValue(mockStatus);

      await checkOTPStatus(req, res, next);

      expect(otpService.checkOTPStatus).toHaveBeenCalledWith(
        "test@example.com"
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockStatus);
    });

    it("should call next with error if email missing", async () => {
      req.query = {}; // no email

      await checkOTPStatus(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AppError));
    });
  });

  // ---------------------- resendOTP ----------------------
  describe("resendOTP", () => {
    it("should generate new OTP and send email", async () => {
      req.body = { email: "test@example.com" };

      (otpService.resendOTP as jest.Mock).mockResolvedValue("654321");
      (emailService.sendOTPEmail as jest.Mock).mockResolvedValue(undefined);

      await resendOTP(req, res, next);

      expect(otpService.resendOTP).toHaveBeenCalledWith("test@example.com");
      expect(emailService.sendOTPEmail).toHaveBeenCalledWith(
        "test@example.com",
        "654321"
      );
      console.log(res.status, " this is from the staatus");
      expect(res.status).toHaveBeenCalledWith();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "OTP resent successfully",
        otp: "654321",
      });
    });

    it("should call next with error if email missing", async () => {
      req.body = {}; // no email

      await resendOTP(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AppError));
    });
  });
});
