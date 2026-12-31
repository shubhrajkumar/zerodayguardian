import mongoose from "mongoose";

const TaskCompletionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true, ref: "User" },
    dayId: { type: String, required: true, trim: true, index: true },
    taskId: { type: String, required: true, trim: true, index: true },
    evidenceType: { type: String, enum: ["machine", "self_report"], required: true },
    evidence: { type: mongoose.Schema.Types.Mixed, default: null },
    xp: { type: Number, required: true, min: 0, default: 0 },
    completedAt: { type: Date, required: true, default: Date.now, index: true },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
    collection: "task_completions",
  }
);

TaskCompletionSchema.index({ userId: 1, dayId: 1, taskId: 1 }, { unique: true });
TaskCompletionSchema.index({ userId: 1, completedAt: -1 });

export const TaskCompletion = mongoose.models.TaskCompletion || mongoose.model("TaskCompletion", TaskCompletionSchema);
export default TaskCompletion;
