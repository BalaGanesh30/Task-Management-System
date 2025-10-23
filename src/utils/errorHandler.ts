import { Request, Response, NextFunction } from "express";
import AppError from "./appError";

// Development error handler
const sendErrorDev = (err: AppError, res: Response) => {
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    stack: err.stack,
    error: err,
  });
};

// Production error handler
const sendErrorProd = (err: AppError, res: Response) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  } else {
    console.error("ERROR 💥", err);
    res.status(500).json({
      status: "error",
      message: "Something went very wrong!",
    });
  }
};

export default (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, res);
  } else if (process.env.NODE_ENV === "production") {
    let error: any = { ...err };
    error.message = err.message;
    error.name = err.name;

    // Handle specific MongoDB errors
    if (error.name === "CastError") {
      error = new AppError(`Invalid ${error.path}: ${error.value}`, 400);
    }

    if (error.code === 11000) {
      error = new AppError(
        `Duplicate field value: ${JSON.stringify(
          error.keyValue
        )}. Please use another value!`,
        400
      );
    }

    if (error.name === "ValidationError") {
      const message = Object.values(error.errors)
        .map((el: any) => el.message)
        .join(". ");
      error = new AppError(`Invalid input data. ${message}`, 400);
    }

    if (error.name === "JsonWebTokenError") {
      error = new AppError("Invalid token. Please log in again!", 401);
    }

    if (error.name === "TokenExpiredError") {
      error = new AppError("Your token has expired! Please log in again.", 401);
    }

    sendErrorProd(error, res);
  }
};

