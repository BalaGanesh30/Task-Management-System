import dotenv from "dotenv";
dotenv.config();
import app from "./src/app";
import mongoose from "mongoose";
import connectDB from "./src/config/db";
import { connectRedis, disconnectRedis } from "./src/config/redisClient";

const PORT = process.env.PORT || 3000;
const DB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/test";

let server: ReturnType<typeof app.listen>;

// ===== Handle Uncaught Exceptions =====
process.on("uncaughtException", (err: Error) => {
  console.error("❌ UNCAUGHT EXCEPTION! Shutting down...");
  console.error(err.name, err.message);
  process.exit(1);
});

// // ===== MongoDB Connect =====
// connectDB(DB_URI).then(() => {
//   server = app.listen(PORT, () => {
//     console.log(`🚀 Server running on http://localhost:${PORT}`);
//   });
// });

// ===== Start Application =====
(async () => {
  try {
    // Connect MongoDB
    await connectDB(DB_URI);

    // Connect Redis
    await connectRedis();

    // Start server
    server = app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Startup error:", err);
    disconnectRedis();
    process.exit(1);
  }
})();

// ===== Handle Unhandled Promise Rejections =====
process.on("unhandledRejection", (reason: any) => {
  console.error("❌ UNHANDLED REJECTION! Shutting down...");
  console.error(reason);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

// ===== Handle MongoDB runtime errors =====
mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB Runtime Error:", err);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received. Shutting down gracefully...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});
