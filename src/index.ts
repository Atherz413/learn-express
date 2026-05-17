import express from 'express';

const app = express();
const PORT = 3000;

app.use(express.json()); // middleware: parse JSON body อัตโนมัติ

app.get('/', (req, res) => {
  res.json({ message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});



// in-memory data (ยังไม่ใช้ DB วันนี้)
const todos: { id: number; title: string; done: boolean }[] = [];
let nextId = 1;

// GET — ดึง todos ทั้งหมด
app.get('/todos', (req, res) => {
  res.json({ data: todos });
});

// POST — สร้าง todo ใหม่
app.post('/todos', (req, res) => {
  const { title } = req.body;
  const todo = { id: nextId++, title, done: false };
  todos.push(todo);
  res.status(201).json({ data: todo });
});

// PATCH — อัปเดต todo ตาม id
app.patch('/todos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const todo = todos.find(t => t.id === id);

  if (!todo) {
    res.status(404).json({ error: 'Not found' });
    return;
  }

  if (req.body.done !== undefined) todo.done = req.body.done;
  if (req.body.title !== undefined) todo.title = req.body.title;

  res.json({ data: todo });
});

// DELETE — ลบ todo ตาม id
app.delete('/todos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = todos.findIndex(t => t.id === id);

  if (index === -1) {
    res.status(404).json({ error: 'Not found' });
    return;
  }

  todos.splice(index, 1);
  res.status(204).send();
});