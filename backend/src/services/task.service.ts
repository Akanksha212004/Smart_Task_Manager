import mongoose from "mongoose";
import Task, { ITask } from '../models/Task.model';
import { TaskStatus } from '../constants/taskStatus';
import { Priority } from '../constants/priority';

import { ApiError } from '../utils/ApiError';

// export interface GetTasksQuery {
//   ownerId: string;
//   search?: string;
//   status?: string;
//   priority?: string;
//   page?: number;
//   limit?: number;
//   sortBy?: string;
//   order?: "asc" | "desc";
// }

export interface GetTasksQuery {
  ownerId: string;

  search?: string | undefined;
  status?: string | undefined;
  priority?: string | undefined;

  page?: number | undefined;
  limit?: number | undefined;

  sortBy?: string | undefined;
  order?: "asc" | "desc" | undefined;
}

export interface PaginatedTasksResult {
  tasks: ITask[];
  totalTasks: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: Priority;
  dueDate?: Date;
  owner: string;
}

export const createTask = async (input: CreateTaskInput): Promise<ITask> => {
  const task = await Task.create({
    ...input,
  });

  return task;
};

export const getTaskById = async (
  taskId: string,
  ownerId: string
): Promise<ITask> => {

  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw new ApiError("Invalid Task ID", 400);
  }

  const task = await Task.findById(taskId);

  if (!task) {
    throw new ApiError("Task not found", 404);
  }

  if (task.owner.toString() !== ownerId) {
    throw new ApiError("You are not authorized to access this task", 403);
  }

  return task;
};


// export const getMyTasks = async (
//   ownerId: string
// ): Promise<ITask[]> => {
//   const tasks = await Task.find({ owner: ownerId }).sort({
//     createdAt: -1,
//   });

//   return tasks;
// };

export const getMyTasks = async (
  query: GetTasksQuery
): Promise<PaginatedTasksResult> => {

  const {
    ownerId,
    search,
    status,
    priority,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    order = 'desc',
  } = query;

  // ── Step 1: Base filter — hamesha sirf logged-in user ke tasks ──
  const filter: Record<string, unknown> = { owner: ownerId };

  // ── Step 2: Status filter ────────────────────────────────────────
  if (status) {
    filter['status'] = status;
  }

  // ── Step 3: Priority filter ──────────────────────────────────────
  if (priority) {
    filter['priority'] = priority;
  }

  // ── Step 4: Search — title ya description mein text dhundo ───────
  if (search && search.trim() !== '') {
    filter['$or'] = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
    // $options: 'i' = case-insensitive
    // "dbms" search karega toh "DBMS", "Dbms" sab milenge
  }

  // ── Step 5: Allowed sort fields whitelist ────────────────────────
  const allowedSortFields = ['createdAt', 'updatedAt', 'dueDate', 'priority', 'title', 'status'];
  const resolvedSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  // Whitelist kyun? Attacker random field names de ke internal
  // structure explore na kar sake — security best practice

  const sortOrder = order === 'asc' ? 1 : -1;

  // ── Step 6: Pagination math ──────────────────────────────────────
  const resolvedPage = Math.max(1, page);
  // page kabhi 0 ya negative nahi hona chahiye
  const resolvedLimit = Math.min(Math.max(1, limit), 50);
  // limit min 1, max 50 — 50 se zyada ek baar mein nahi denge
  const skip = (resolvedPage - 1) * resolvedLimit;

  // ── Step 7: DB queries — count aur data parallel chalao ──────────
  const [tasks, totalTasks] = await Promise.all([
    Task.find(filter)
      .sort({ [resolvedSortBy]: sortOrder })
      .skip(skip)
      .limit(resolvedLimit),
    Task.countDocuments(filter),
    // countDocuments same filter use karta hai
    // dono parallel chalte hain — ek ke baad ek nahi
  ]);

  // ── Step 8: Pagination metadata calculate karo ───────────────────
  const totalPages = Math.ceil(totalTasks / resolvedLimit);

  return {
    tasks,
    totalTasks,
    totalPages,
    currentPage: resolvedPage,
    hasNextPage: resolvedPage < totalPages,
    hasPreviousPage: resolvedPage > 1,
  };
};


export const updateTask = async (
  taskId: string,
  ownerId: string,
  updates: {
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: Priority;
    dueDate?: Date;
  }
): Promise<ITask> => {

  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw new ApiError("Invalid Task ID", 400);
  }

  // Step 1: task exist karta hai?
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError('Task not found', 404);
  }

  // Step 2: yeh task logged-in user ka hai?
  if (task.owner.toString() !== ownerId) {
    throw new ApiError('You are not authorized to update this task', 403);
  }

  // Step 3: sirf woh fields update karo jo request mein aaye hain
  if (updates.title !== undefined) task.title = updates.title;
  if (updates.description !== undefined) task.description = updates.description;
  if (updates.status !== undefined) task.status = updates.status;
  if (updates.priority !== undefined) task.priority = updates.priority;
  if (updates.dueDate !== undefined) task.dueDate = new Date(updates.dueDate);

  // Step 4: save karo — Mongoose timestamps updatedAt auto-update karega
  await task.save();

  return task;
};

export const deleteTask = async (
  taskId: string,
  ownerId: string
): Promise<void> => {

  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw new ApiError("Invalid Task ID", 400);
  }

  const task = await Task.findById(taskId);

  if (!task) {
    throw new ApiError('Task not found', 404);
  }

  if (task.owner.toString() !== ownerId) {
    throw new ApiError('You are not authorized to delete this task', 403);
  }

  await task.deleteOne();
};