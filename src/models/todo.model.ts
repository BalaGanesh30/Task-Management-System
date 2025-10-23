import mongoose, { Schema, Document } from "mongoose";

export interface ITodo extends Document {
  title: string;
  description?: string;
  completed: boolean;
  priority?: "low" | "medium" | "high";
  deleted?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TodoSchema: Schema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    completed: { type: Boolean, default: false },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// 🔹 Indexes for faster queries
TodoSchema.index({ title: 1 }); // Ascending index for title search
TodoSchema.index({ completed: 1 }); // For filtering completed todos
TodoSchema.index({ priority: 1 }); // For priority-based queries
TodoSchema.index({ deleted: 1 }); // For soft-deleted filtering
TodoSchema.index({ createdAt: -1 }); // For sorting by newest first
TodoSchema.index({ title: "text", description: "text" }); // Full-text search

export default mongoose.model<ITodo>("Todo", TodoSchema);
