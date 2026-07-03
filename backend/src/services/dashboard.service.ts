import mongoose from "mongoose";

import Task from '../models/Task.model';
import { TASK_STATUS } from '../constants/taskStatus';
import { PRIORITY } from '../constants/priority';

export interface DashboardStats {
    totalTasks: number;
    todo: number;
    inProgress: number;
    done: number;
    overdue: number;
    completionRate: number;
    highPriority: number;
    mediumPriority: number;
    lowPriority: number;
    tasksDueToday: number;
    recentTasks: {
        _id: mongoose.Types.ObjectId;
        title: string;
        status: string;
        priority: string;
        dueDate?: Date;
        createdAt: Date;
    }[];
}

export const getDashboardStats = async (userId: string): Promise<DashboardStats> => {
    const now = new Date();

    // Day start and end for "due today" calculation
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const todayEnd = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        23,
        59,
        59,
        999
    );

    // Single aggregation pipeline — one DB round trip
    // const [result] = await Task.aggregate([

    const [result = {
        statusCounts: [],
        priorityCounts: [],
        overdue: [],
        tasksDueToday: [],
        total: [],
        recentTasks: [],
    }] = await Task.aggregate([
        {
            // Step 1: Sirf is user ke tasks
            $match: { owner: new mongoose.Types.ObjectId(userId), },
        },
        {
            // Step 2: $facet — multiple calculations ek saath
            $facet: {

                // ── Status counts ──────────────────────────────────────
                statusCounts: [
                    {
                        $group: {
                            _id: '$status',
                            count: { $sum: 1 },
                        },
                    },
                ],

                // ── Priority counts ────────────────────────────────────
                priorityCounts: [
                    {
                        $group: {
                            _id: '$priority',
                            count: { $sum: 1 },
                        },
                    },
                ],

                // ── Overdue tasks ──────────────────────────────────────
                // dueDate past ho gayi aur status Done nahi hai
                overdue: [
                    {
                        $match: {
                            dueDate: { $lt: now },
                            status: { $ne: TASK_STATUS.DONE },
                        },
                    },
                    { $count: 'count' },
                ],

                // ── Tasks due today ────────────────────────────────────
                tasksDueToday: [
                    {
                        $match: {
                            dueDate: { $gte: todayStart, $lte: todayEnd },
                            status: { $ne: TASK_STATUS.DONE },
                        },
                    },
                    { $count: 'count' },
                ],

                // ── Total count ────────────────────────────────────────
                total: [
                    { $count: 'count' },
                ],

                // ── Recent 5 tasks ─────────────────────────────────────
                recentTasks: [
                    { $sort: { createdAt: -1 } },
                    { $limit: 5 },
                    {
                        $project: {
                            _id: 1,
                            title: 1,
                            status: 1,
                            priority: 1,
                            dueDate: 1,
                            createdAt: 1,
                        },
                    },
                ],

            },
        },
    ]);

    // ── Extract status counts ──────────────────────────────────────
    const statusMap: Record<string, number> = {};
    for (const s of result.statusCounts) {
        statusMap[s._id] = s.count;
    }

    // ── Extract priority counts ────────────────────────────────────
    const priorityMap: Record<string, number> = {};
    for (const p of result.priorityCounts) {
        priorityMap[p._id] = p.count;
    }

    const totalTasks = result.total[0]?.count ?? 0;
    const todo = statusMap[TASK_STATUS.TODO] ?? 0;
    const inProgress = statusMap[TASK_STATUS.IN_PROGRESS] ?? 0;
    const done = statusMap[TASK_STATUS.DONE] ?? 0;
    const overdue = result.overdue[0]?.count ?? 0;
    const tasksDueToday = result.tasksDueToday[0]?.count ?? 0;
    const highPriority = priorityMap[PRIORITY.HIGH] ?? 0;
    const mediumPriority = priorityMap[PRIORITY.MEDIUM] ?? 0;
    const lowPriority = priorityMap[PRIORITY.LOW] ?? 0;

    // ── Completion rate ────────────────────────────────────────────
    // Business logic — service mein, controller mein nahi
    const completionRate = totalTasks > 0
        ? Number(((done / totalTasks) * 100).toFixed(2))
        : 0;

    return {
        totalTasks,
        todo,
        inProgress,
        done,
        overdue,
        completionRate,
        highPriority,
        mediumPriority,
        lowPriority,
        tasksDueToday,
        recentTasks: result.recentTasks,
    };
};