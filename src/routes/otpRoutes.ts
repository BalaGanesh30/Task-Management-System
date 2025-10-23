import { Router } from "express";
import { body, query } from "express-validator";
import * as ctrl from "../controllers/otpController";
import validate from "../utils/validate";

const router = Router();

// Generate OTP
router.post(
  "/generate",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
    body("purpose")
      .optional()
      .isIn(["register", "login", "reset"])
      .withMessage("Invalid purpose"),
  ],
  validate,
  ctrl.generateOTP
);

// Verify OTP
router.post(
  "/verify",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
    body("otp")
      .isString()
      .isLength({ min: 4, max: 6 })
      .withMessage("OTP must be 4–6 characters"),
  ],
  validate,
  ctrl.verifyOTP
);

// Check OTP status
router.get(
  "/status",
  [
    query("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
  ],
  validate,
  ctrl.checkOTPStatus
);

// Resend OTP
router.post(
  "/resend",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
  ],
  validate,
  ctrl.resendOTP
);

export default { path: "/auth", router };
