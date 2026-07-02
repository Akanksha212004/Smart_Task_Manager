import { Request, Response } from "express";
import { registerUser, loginUser, getCurrentUser } from "../services/auth.service";
import { ApiResponse } from "../utils/ApiResponse";
import catchAsync from "../utils/catchAsync";
import { AuthRequest } from "../middleware/auth.middleware";

export const register = catchAsync(
  async (req: Request, res: Response) => {

    const { name, email, password } = req.body;

    const result = await registerUser(
      name,
      email,
      password
    );

    // const { passwordHash, refreshToken, ...safeUser } = result.user.toObject();

    res.status(201).json(
      new ApiResponse(
        201,
        result,
        "User registered successfully",
      )
    );
  }
);

export const login = catchAsync(
  async (req: Request, res: Response) => {

    const { email, password } = req.body;

    const result = await loginUser(
      email,
      password
    );

    res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Login successful"
      )
    );
  }
);

export const getMe = catchAsync(
  async (req: AuthRequest, res: Response) => {

    if (!req.user) {
      throw new Error("Unauthorized");
    }

    const user = await getCurrentUser(
      req.user.userId
    );

    res.status(200).json(
      new ApiResponse(
        200,
        user,
        "User fetched successfully"
      )
    );
  }
);