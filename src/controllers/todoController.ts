import { Request, Response, NextFunction } from "express";
import * as service from "../services/todo.service";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/appError";

export const create = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const todo = await service.createTodo(req.body);
    res.status(201).json({ data: todo });
  }
);

export const getOne = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const todo = await service.getTodoById(req.params.id);
    if (!todo) return next(new AppError("Todo not found", 404));
    res.json({ data: todo });
  }
);

export const update = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const todo = await service.updateTodo(req.params.id, req.body);
    if (!todo) return next(new AppError("Todo not found or deleted", 404));
    res.json({ data: todo });
  }
);

export const remove = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const todo = await service.softDeleteTodo(req.params.id);
    if (!todo) return next(new AppError("Todo not found", 404));
    res.json({ message: "Todo soft-deleted" });
  }
);

export const destroy = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const todo = await service.hardDeleteTodo(req.params.id);
    if (!todo) return next(new AppError("Todo not found", 404));
    res.json({ message: "Todo hard-deleted" });
  }
);

export const list = catchAsync(async (req: Request, res: Response) => {
  const { page, limit, sortBy, sortDir, search, completed, priority } =
    req.query;

  const q = {
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
    sortBy: sortBy as string | undefined,
    sortDir: (sortDir as "asc" | "desc") || "desc",
    search: search as string | undefined,
    completed: completed === undefined ? undefined : completed === "true",
    priority: priority as string | undefined,
  };

  const result = await service.listTodos(q);
  res.json(result);
});
