// import mongoose from "mongoose";
// import request from "supertest";
// import { MongoMemoryServer } from "mongodb-memory-server";
// import app from "../app";
// import Todo from "../models/todo.model";

// let mongoServer: MongoMemoryServer;

// beforeAll(async () => {
//   mongoServer = await MongoMemoryServer.create();
//   const uri = mongoServer.getUri();
//   await mongoose.connect(uri);
// });

// afterAll(async () => {
//   await mongoose.connection.dropDatabase();
//   await mongoose.connection.close();
//   await mongoServer.stop();
// });

// beforeEach(async () => {
//   await Todo.deleteMany({});
// });

// describe("Todo API", () => {
//   it("creates a todo", async () => {
//     const res = await request(app)
//       .post("/api/v1/todos")
//       .send({ title: "test todo", description: "desc", priority: "high" })
//       .expect(201);

//     expect(res.body.data).toHaveProperty("_id");
//     expect(res.body.data.title).toBe("test todo");
//     expect(res.body.data.priority).toBe("high");
//   });

//   it("lists todos with pagination", async () => {
//     for (let i = 1; i <= 15; i++) {
//       await Todo.create({ title: `t${i}` });
//     }

//     const res = await request(app)
//       .get("/api/v1/todos")
//       .query({ page: 2, limit: 5 })
//       .expect(200);

//     expect(res.body.meta.page).toBe(2);
//     expect(res.body.items.length).toBe(5);
//     expect(res.body.meta.total).toBe(15);
//   });

//   it("updates a todo", async () => {
//     const t = await Todo.create({ title: "before" });
//     const res = await request(app)
//       .patch(`/api/v1/todos/${t._id}`)
//       .send({ title: "after", completed: true })
//       .expect(200);

//     expect(res.body.data.title).toBe("after");
//     expect(res.body.data.completed).toBe(true);
//   });

//   it("soft deletes a todo", async () => {
//     const t = await Todo.create({ title: "toDelete" });
//     await request(app).delete(`/api/v1/todos/${t._id}`).expect(200);

//     const found = await Todo.findById(t._id);
//     expect(found?.deleted).toBe(true);
//   });

//   it("supports search and filters", async () => {
//     await Todo.create({ title: "apple", description: "fruit" });
//     await Todo.create({ title: "banana", description: "yellow" });
//     const res = await request(app)
//       .get("/api/v1/todos")
//       .query({ search: "app" })
//       .expect(200);
//     expect(res.body.items.length).toBe(1);
//     expect(res.body.items[0].title).toBe("apple");
//   });
// });

// // __tests__/todo.test.ts
// // import request from "supertest";
// // import app from "../app";
// // import Todo from "../models/todo.model";

// // describe("Todo API", () => {
// //   it("creates a todo", async () => {
// //     const res = await request(app)
// //       .post("/api/todos")
// //       .send({ title: "test todo", description: "desc", priority: "high" })
// //       .expect(201);

// //     expect(res.body.data).toHaveProperty("_id");
// //     expect(res.body.data.title).toBe("test todo");
// //     expect(res.body.data.priority).toBe("high");
// //   });

// //   it("lists todos with pagination", async () => {
// //     for (let i = 1; i <= 15; i++) {
// //       await Todo.create({ title: `t${i}` });
// //     }

// //     const res = await request(app)
// //       .get("/api/todos")
// //       .query({ page: 2, limit: 5 })
// //       .expect(200);

// //     expect(res.body.meta.page).toBe(2);
// //     expect(res.body.items.length).toBe(5);
// //     expect(res.body.meta.total).toBe(15);
// //   });

// //   it("updates a todo", async () => {
// //     const t = await Todo.create({ title: "before" });
// //     const res = await request(app)
// //       .patch(`/api/todos/${t._id}`)
// //       .send({ title: "after", completed: true })
// //       .expect(200);

// //     expect(res.body.data.title).toBe("after");
// //     expect(res.body.data.completed).toBe(true);
// //   });

// //   it("soft deletes a todo", async () => {
// //     const t = await Todo.create({ title: "toDelete" });
// //     await request(app).delete(`/api/todos/${t._id}`).expect(200);

// //     const found = await Todo.findById(t._id);
// //     expect(found?.deleted).toBe(true);
// //   });

// //   it("supports search and filters", async () => {
// //     await Todo.create({ title: "apple", description: "fruit" });
// //     await Todo.create({ title: "banana", description: "yellow" });

// //     const res = await request(app)
// //       .get("/api/todos")
// //       .query({ search: "app" })
// //       .expect(200);

// //     expect(res.body.items.length).toBe(1);
// //     expect(res.body.items[0].title).toBe("apple");
// //   });
// // });
