import Todo, { ITodo } from "../models/todo.model";
import { FilterQuery } from "mongoose";

interface QueryOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
  search?: string;
  completed?: boolean;
  priority?: string;
}

export const createTodo = async (payload: Partial<ITodo>) => {
  const t = new Todo(payload);
  return t.save();
};

export const getTodoById = async (id: string) => {
  return Todo.findOne({ _id: id, deleted: false }).exec();
};

export const updateTodo = async (id: string, payload: Partial<ITodo>) => {
  return Todo.findOneAndUpdate({ _id: id, deleted: false }, payload, {
    new: true,
  }).exec();
};

export const softDeleteTodo = async (id: string) => {
  return Todo.findByIdAndUpdate(id, { deleted: true }, { new: true }).exec();
};

export const hardDeleteTodo = async (id: string) => {
  return Todo.findByIdAndDelete(id).exec();
};

export const listTodos = async (opts: QueryOptions) => {
  const page = Math.max(1, opts.page || 1);
  const limit = Math.max(1, Math.min(100, opts.limit || 10));
  const skip = (page - 1) * limit;
  const escapeRegex = (text: string) =>
    text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const filter: FilterQuery<ITodo> = { deleted: false };
  if (typeof opts.completed === "boolean") filter.completed = opts.completed;
  if (opts.priority) filter.priority = opts.priority;
  if (opts.search) {
    const searchRegex = new RegExp(escapeRegex(opts.search), "i");
    filter.$or = [{ title: searchRegex }, { description: searchRegex }];
  }

  const sort: any = {};
  if (opts.sortBy) {
    sort[opts.sortBy] = opts.sortDir === "desc" ? -1 : 1;
  } else {
    sort["createdAt"] = -1;
  }

  const [items, total] = await Promise.all([
    Todo.find(filter).sort(sort).skip(skip).limit(limit).exec(),
    Todo.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};
