import { Router } from 'express';
import { protect } from '../middleware/auth.middleware';
import { createTaskValidator, updateTaskValidator, getTasksValidator } from '../validators/task.validator';
import { validate } from '../middleware/validate.middleware';
import { createTaskHandler, getMyTasksHandler, getTaskByIdHandler, updateTaskHandler, deleteTaskHandler } from '../controllers/task.controller';


// import { Request, Response, NextFunction } from "express";

const router = Router();

// POST /api/v1/tasks
// Flow: protect → createTaskValidator → validate → createTaskHandler
router.post('/', protect, createTaskValidator, validate, createTaskHandler);

// GET /api/v1/tasks
// Flow: protect → getMyTasksHandler
// Validator ki zaroorat nahi — koi body input nahi hai is route mein
router.get(
  '/',
  // (req: Request, res: Response, next: NextFunction) => {
  //   console.log("GET TASKS ROUTE HIT");
  //   next();
  // },
  protect,
  getTasksValidator,
  validate,
  getMyTasksHandler
);

// GET /api/tasks/:id
router.get(
    "/:id",
    protect,
    getTaskByIdHandler
);


// PATCH 
router.patch('/:id', protect, updateTaskValidator, validate, updateTaskHandler);

// DELETE /api/v1/tasks/:id
router.delete('/:id', protect, deleteTaskHandler);

export default router;