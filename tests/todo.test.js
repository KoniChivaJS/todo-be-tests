const request = require("supertest");
const app = require("../src/index");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

beforeEach(async () => {
  await prisma.todo.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Todo API integration tests", () => {
  test("POST /todos → створює новий todo", async () => {
    const res = await request(app).post("/todos").send({ title: "Buy milk" });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Buy milk");

    const todoInDb = await prisma.todo.findUnique({
      where: { id: res.body.id },
    });
    expect(todoInDb).not.toBeNull();
  });

  test("GET /todos → повертає список", async () => {
    await prisma.todo.createMany({
      data: [{ title: "Task 1" }, { title: "Task 2" }],
    });
    const res = await request(app).get("/todos");
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });

  test("GET /todos/:id → повертає один todo", async () => {
    const todo = await prisma.todo.create({ data: { title: "Read book" } });
    const res = await request(app).get(`/todos/${todo.id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Read book");
  });

  test("PUT /todos/:id → оновлює todo", async () => {
    const todo = await prisma.todo.create({ data: { title: "Clean room" } });
    const res = await request(app)
      .put(`/todos/${todo.id}`)
      .send({ title: "Clean kitchen", completed: true });
    expect(res.status).toBe(200);
    expect(res.body.completed).toBe(true);

    const updated = await prisma.todo.findUnique({ where: { id: todo.id } });
    expect(updated.title).toBe("Clean kitchen");
  });

  test("DELETE /todos/:id → видаляє todo", async () => {
    const todo = await prisma.todo.create({ data: { title: "Do homework" } });
    const res = await request(app).delete(`/todos/${todo.id}`);
    expect(res.status).toBe(204);

    const inDb = await prisma.todo.findUnique({ where: { id: todo.id } });
    expect(inDb).toBeNull();
  });

  test("POST /todos без title → повертає 400", async () => {
    const res = await request(app).post("/todos").send({});
    expect(res.status).toBe(400);
  });

  test("GET /todos/:id (неіснуючий) → повертає 404", async () => {
    const res = await request(app).get("/todos/9999");
    expect(res.status).toBe(404);
  });
});
