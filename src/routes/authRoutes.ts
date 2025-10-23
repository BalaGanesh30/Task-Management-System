import { Router } from "express";
import { body } from "express-validator";
import * as ctrl from "../controllers/authController";
import { protect, restrictTo } from "../middleware/auth.middleware";
import validate from "../utils/validate";
import { refreshAccessToken } from "../middleware/auth.middleware"

const router = Router();

// ---------------------------
// Signup
// ---------------------------
router.post(
  "/signup",
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  validate,
  ctrl.signup
);

// ---------------------------
// Login
// ---------------------------
router.post(
  "/login",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  ctrl.login
);

// ---------------------------
// Logout
// ---------------------------
router.post("/logout", ctrl.logout);

// ---------------------------
// Refresh Access Token
// ---------------------------
router.post("/refresh-token", refreshAccessToken);

// ---------------------------
// Get Profile (Authenticated Users Only)
// ---------------------------
router.get("/me", protect, ctrl.getProfile);

// ---------------------------
// Update Password
// ---------------------------
router.patch(
  "/update-password",
  protect,
  [
    body("currentPassword")
      .notEmpty()
      .withMessage("Current password is required"),
    body("newPassword")
      .isLength({ min: 6 })
      .withMessage("New password must be at least 6 characters"),
  ],
  validate,
  ctrl.updatePassword
);

// ---------------------------
// Admin-only route example
// ---------------------------
router.get("/admin-only", protect, restrictTo("admin"), (req, res) => {
  res.json({ message: "Welcome Admin!" });
});

export default { path: "/authuser", router };
