import { Response } from "express";

import catchAsync from "../utils/catchAsync";
import { ApiResponse } from "../utils/ApiResponse";
import { AuthRequest } from "../middleware/auth.middleware";

import * as DashboardService from "../services/dashboard.service";

export const getDashboardHandler = catchAsync(
  async (req: AuthRequest, res: Response) => {

    const dashboard = await DashboardService.getDashboardStats(
      req.user!.userId
    );

    res.status(200).json(
      new ApiResponse(
        200,
        dashboard,
        "Dashboard fetched successfully"
      )
    );
  }
);