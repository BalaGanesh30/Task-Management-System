// app.ts (TypeScript version, can adapt for JS)
import dotenv from "dotenv";
dotenv.config();
import express from "express";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";
import path from "path";
import "express-async-errors";
import mainRouter from "./routes/mainRoutes";
import errorHandler from "./utils/errorHandler";
import AppError from "./utils/appError";
import cookieParser from "cookie-parser";
import { redisClient, connectRedis } from "./config/redisClient";

const app = express();
//cookie parser
app.use(cookieParser());
// ===== 1. SECURITY HEADERS =====
app.use(helmet());

// ===== 2. ENABLE CORS =====
app.use(cors());

// ===== 3. RATE LIMITING =====
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api", limiter);

// ===== 4. PARSERS =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== 5. LOGGING =====
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ===== 6. STATIC FILES =====
app.use(express.static(path.join(__dirname, "../public")));

// ===== 7. HEALTH CHECK AND SERVER =====

app.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Welcome to the Todo API!",
  });
});

app.get("/health", async (req, res) => {
  try {
    await redisClient.ping();
    res.json({
      status: "OK",
      redis: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    res.status(500).json({
      status: "ERROR",
      redis: "disconnected",
      error: error.message,
    });
  }
});
// ===== 8. API ROUTES =====
app.use("/api/v1", mainRouter);
// ===== 9. 404 HANDLER =====
app.all("*", (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// ===== 10. GLOBAL ERROR HANDLER =====
app.use(errorHandler);

// // ===== 11. START SERVER WITH REDIS =====
// async function startServer() {
//   try {
//     await connectRedis();

//     const PORT = process.env.PORT || 3000;
//     app.listen(PORT, () => {
//       console.log(`✅ Server running on port ${PORT}`);
//       // console.log(`🚀 OTP API available at http://localhost:${PORT}/api/auth`);
//     });
//   } catch (error) {
//     console.error("❌ Failed to start server:", error);
//     process.exit(1);
//   }
// }

// startServer();

export default app;
