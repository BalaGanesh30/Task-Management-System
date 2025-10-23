// import { Request, Response, NextFunction } from "express";
// import AppError from "../utils/appError";
// import jwt, { JwtPayload } from "jsonwebtoken";

// interface CustomRequest extends Request {
//   user?: string | JwtPayload;
// }

// const authMiddleware = (
//   req: CustomRequest,
//   res: Response,
//   next: NextFunction
// ) => {
//   try {
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith("Bearer ")) {
//       //   return  res.status(401).json({ message: "No token provided" });
//       return next(new AppError("No token provided", 401));
//     }

//     const token = authHeader.split(" ")[1];

//     const decoded = jwt.verify(token, process.env.JWT_SECRET as string);

//     req.user = decoded; // attach user info to request object
//     next();
//   } catch (error) {
//     // return res.status(401).json({ message: "Invalid or expired token" });
//     return next(new AppError("Invalid or expired token", 401));
//   }
// };

// export default authMiddleware;
