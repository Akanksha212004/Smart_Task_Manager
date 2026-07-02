import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError";

// interface AuthPayload {
//   userId: string;
// }

export interface AuthRequest extends Request {
  user?: {
    userId: string;
  };
}

export const protect = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ApiError("Not authenticated. Please login.", 401));
  }

  const token = authHeader.split(" ")[1]!;

  try {

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    );

    if (typeof decoded === "string") {
      return next(new ApiError("Invalid token", 401));
    }

    req.user = {
      userId: decoded.userId as string,
    };

    next();

  } catch {
    next(new ApiError("Invalid or expired token", 401));
  }
};
