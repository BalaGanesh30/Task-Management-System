import { Request, Response, NextFunction } from "express";

/**
 * Wraps async functions to automatically pass errors to Express error handler.
 */
export default function catchAsync(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}
