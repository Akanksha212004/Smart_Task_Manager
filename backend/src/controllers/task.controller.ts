import { Response } from 'express';
import catchAsync from '../utils/catchAsync';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthRequest } from '../middleware/auth.middleware';
import * as TaskService from '../services/task.service';

export const createTaskHandler = catchAsync(async (req: AuthRequest, res: Response) => {
  const task = await TaskService.createTask({
    ...req.body,
    owner: req.user!.userId,
  });

  res.status(201).json(new ApiResponse(201, task, "Task created successfully"));
});

// export const getMyTasksHandler = catchAsync(async (req: AuthRequest, res: Response) => {
//   const tasks = await TaskService.getMyTasks(req.user!.userId);

//   res.status(200).json(new ApiResponse(200, tasks, "Tasks fetched successfully"));
// });

export const getMyTasksHandler = catchAsync(
  async (req: AuthRequest, res: Response) => {

    const result = await TaskService.getMyTasks({
      ownerId: req.user!.userId,
      search: req.query.search as string | undefined,
      status: req.query.status as string | undefined,
      priority: req.query.priority as string | undefined,
      page: req.query.page ? Number(req.query.page) : undefined,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      sortBy: req.query.sortBy as string | undefined,
      order: req.query.order as "asc" | "desc" | undefined,
    });

    res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Tasks fetched successfully"
      )
    );
  }
);

export const getTaskByIdHandler = catchAsync(
  async (req: AuthRequest, res: Response) => {

    const task = await TaskService.getTaskById(
      req.params.id as string,
      req.user!.userId
    );

    res.status(200).json(
      new ApiResponse(
        200,
        task,
        "Task fetched successfully"
      )
    );
  }
);

export const updateTaskHandler = catchAsync(
  async (req: AuthRequest, res: Response) => {

    const task = await TaskService.updateTask(
      req.params.id as string,
      req.user!.userId,
      req.body
    );

    res.status(200).json(
      new ApiResponse(
        200,
        task,
        "Task updated successfully"
      )
    );
  }
);

export const deleteTaskHandler = catchAsync(
  async (req: AuthRequest, res: Response) => {
    await TaskService.deleteTask(
      req.params.id as string,
      req.user!.userId
    );

    res.status(200).json(
      new ApiResponse(
        200,
        null,
        "Task deleted successfully"
      )
    );
  }
);