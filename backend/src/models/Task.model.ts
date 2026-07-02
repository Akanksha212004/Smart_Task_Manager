import mongoose, { Document, Schema } from 'mongoose';
import { TASK_STATUS, TaskStatus } from '../constants/taskStatus';
import { PRIORITY, Priority } from '../constants/priority';

export interface ITask extends Document {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: Date;
  owner: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },

    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: TASK_STATUS.TODO,
    },

    priority: {
      type: String,
      enum: Object.values(PRIORITY),
      default: PRIORITY.MEDIUM,
    },

    dueDate: {
      type: Date,
      validate: {
        validator: function(value: Date) {
          return !value || value >= new Date();
        },
        message: "Due date cannot be in the past"
      }
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
      // index: true — kyunki har query "is user ke tasks dikhao"
      // owner field pe filter karegi. Yeh sabse common query hai.
    },
  },
  {
    timestamps: true,
  }
);

const Task = mongoose.model<ITask>('Task', TaskSchema);
export default Task;