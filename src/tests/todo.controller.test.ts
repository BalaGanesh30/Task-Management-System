// __tests__/todo.controller.test.ts
import { Request, Response, NextFunction } from "express";
import * as service from "../services/todo.service";
import * as controller from "../controllers/todoController";
import AppError from "../utils/appError";

// Mock the service layer
jest.mock("../services/todo.service");
const mockedService = service as jest.Mocked<typeof service>;

// Fake Express response helper
const mockResponse = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("Todo Controller", () => {
  let res: any;
  let next: NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
    res = mockResponse();
    next = jest.fn();
  });

  // -------------------------
  describe("create", () => {
    it("should create and return todo", async () => {
      const req = { body: { title: "test" } } as Request;
      mockedService.createTodo.mockResolvedValue({
        _id: "1",
        title: "test",
      } as any);

      await controller.create(req, res, next);

      expect(mockedService.createTodo).toHaveBeenCalledWith({ title: "test" });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        data: { _id: "1", title: "test" },
      });
    });
  });

  // -------------------------
  describe("getOne", () => {
    it("should return todo if found", async () => {
      const req = { params: { id: "123" } } as any;
      mockedService.getTodoById.mockResolvedValue({
        _id: "123",
        title: "hello",
      } as any);

      await controller.getOne(req, res, next);

      expect(mockedService.getTodoById).toHaveBeenCalledWith("123");
      expect(res.json).toHaveBeenCalledWith({
        data: { _id: "123", title: "hello" },
      });
    });

    it("should call next with AppError if not found", async () => {
      const req = { params: { id: "123" } } as any;
      mockedService.getTodoById.mockResolvedValue(null);

      await controller.getOne(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AppError));
    });
  });

  // -------------------------
  describe("update", () => {
    it("should update and return todo", async () => {
      const req = { params: { id: "123" }, body: { title: "updated" } } as any;
      mockedService.updateTodo.mockResolvedValue({
        _id: "123",
        title: "updated",
      } as any);

      await controller.update(req, res, next);

      expect(mockedService.updateTodo).toHaveBeenCalledWith("123", {
        title: "updated",
      });
      expect(res.json).toHaveBeenCalledWith({
        data: { _id: "123", title: "updated" },
      });
    });

    it("should 404 if update fails", async () => {
      const req = { params: { id: "x" }, body: {} } as any;
      mockedService.updateTodo.mockResolvedValue(null);

      await controller.update(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AppError));
    });
  });

  // -------------------------
  describe("remove", () => {
    it("should soft delete todo", async () => {
      const req = { params: { id: "123" } } as any;
      mockedService.softDeleteTodo.mockResolvedValue({
        _id: "123",
        deleted: true,
      } as any);

      await controller.remove(req, res, next);

      expect(mockedService.softDeleteTodo).toHaveBeenCalledWith("123");
      expect(res.json).toHaveBeenCalledWith({ message: "Todo soft-deleted" });
    });

    it("should 404 if not found", async () => {
      const req = { params: { id: "123" } } as any;
      mockedService.softDeleteTodo.mockResolvedValue(null);

      await controller.remove(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AppError));
    });
  });

  // -------------------------
  describe("destroy", () => {
    it("should hard delete todo", async () => {
      const req = { params: { id: "123" } } as any;
      mockedService.hardDeleteTodo.mockResolvedValue({ _id: "123" } as any);

      await controller.destroy(req, res, next);

      expect(mockedService.hardDeleteTodo).toHaveBeenCalledWith("123");
      expect(res.json).toHaveBeenCalledWith({ message: "Todo hard-deleted" });
    });
  });

  // -------------------------
  describe("list", () => {
    it("should list todos", async () => {
      const req = { query: { page: "1", limit: "10" } } as any;
      mockedService.listTodos.mockResolvedValue({
        items: [{ _id: "1", title: "foo" }],
        meta: { page: 1, limit: 10, total: 1 },
      } as any);

      await controller.list(req, res, next);

      expect(mockedService.listTodos).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        sortBy: undefined,
        sortDir: "desc",
        search: undefined,
        completed: undefined,
        priority: undefined,
      });
      expect(res.json).toHaveBeenCalledWith({
        items: [{ _id: "1", title: "foo" }],
        meta: { page: 1, limit: 10, total: 1 },
      });
    });
  });
});
