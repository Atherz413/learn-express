import express, { Request, Response, NextFunction} from 'express';
import { body, validationResult } from 'express-validator';

const app = express();
const PORT = 3000;

// ─── Built-in middleware ────────────────────────── parse JSON body → req.body
app.use(express.json());

// ─── Custom middleware: Logger ──────────────────── ส่งต่อไป middleware/route ถัดไป
const logger = (req: Request, res: Response, next: NextFunction) =>{
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
};

// ใช้กับทุก route
app.use(logger);

// ─── In-memory data ────────────────────────────────────────────
const todos: { id: number; title: string; done: boolean }[] = [];
let nextId = 1;

// ─── Routes ───────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: 'Server is running' });
});

// GET — ดึง todos ทั้งหมด
app.get('/todos', (req, res) => {
  res.json({ data: todos });
});

// POST — สร้าง todo ใหม่
const createTodoRules = [
  body('title').notEmpty().withMessage('Title is required'),
  body('title').isString().withMessage('Title must be a string'),
];

app.post('/todos', createTodoRules, (req: Request, res: Response, next: NextFunction) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ error: 'Validation failed', code: 'VALIDATION_ERROR', details: errors.array() });
      return;
    }

    const { title } = req.body;
    const todo = { id: nextId++, title, done: false };
    todos.push(todo);
    res.status(201).json({ data: todo });
  } catch (err) {
    next(err);
  }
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

// ─── Error handling middleware ───────────────────────── หลัง routes ทั้งหมด ก่อน app.listen
const errorHandler = (err: Error, req: Request, res: Response) => {
  console.error(`[Error] ${err.message}`);
  res.status(500).json({error: 'Internal Server Error',code: 'SERVER_ERROR'});
};

// ต้องวางไว้สุดท้ายเสมอ
app.use(errorHandler);

// ─── Start server ────────────────────────────────────── อยู่ล่างสุดของไฟล์
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});