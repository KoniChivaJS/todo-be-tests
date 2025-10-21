const express = require("express");
const { prisma } = require("./prismaClient");

const app = express();
app.use(express.json());

app.post("/todos", async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });
  const todo = await prisma.todo.create({ data: { title } });
  res.status(201).json(todo);
});

app.get("/todos", async (_, res) => {
  const todos = await prisma.todo.findMany();
  res.json(todos);
});

app.get("/todos/:id", async (req, res) => {
  const todo = await prisma.todo.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!todo) return res.status(404).json({ error: "Not found" });
  res.json(todo);
});

app.put("/todos/:id", async (req, res) => {
  const { title, completed } = req.body;
  try {
    const updated = await prisma.todo.update({
      where: { id: Number(req.params.id) },
      data: { title, completed },
    });
    res.json(updated);
  } catch {
    res.status(404).json({ error: "Not found" });
  }
});

app.delete("/todos/:id", async (req, res) => {
  try {
    await prisma.todo.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch {
    res.status(404).json({ error: "Not found" });
  }
});

module.exports = app;
