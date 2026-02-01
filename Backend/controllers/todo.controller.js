import Todo from "../models/Todo.js";

/* CREATE TODO */
export const createTodo = async (req, res) => {
  const { title, description, dueDate, status, priority } = req.body;

  const todo = await Todo.create({
    title,
    description,
    dueDate,
    status,
    priority,
    user: req.user._id,
  });

  res.status(201).send(todo);
};

/* GET MY TODOS (USER) */
export const getMyTodos = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 5;
  const skip = (page - 1) * limit;

  let filter = {
    user: req.user._id,
  };

  //  Filters
  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.priority) {
    filter.priority = req.query.priority;
  }

  const total = await Todo.countDocuments(filter);

  const todos = await Todo.find(filter)
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  res.send({
    page,
    pages: Math.ceil(total / limit),
    total,
    todos,
  });
};

/* GET ALL TODOS (ADMIN) */
export const getAllTodos = async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).send("Admin only");
  }

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 5;
  const skip = (page - 1) * limit;

  let filter = {};

  //  Filters
  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.priority) {
    filter.priority = req.query.priority;
  }

  const total = await Todo.countDocuments(filter);

  const todos = await Todo.find(filter)
    .populate("user", "name email")
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  res.send({
    page,
    pages: Math.ceil(total / limit),
    total,
    todos,
  });
};

/* UPDATE TODO */
export const updateTodo = async (req, res) => {
  const todo = await Todo.findById(req.params.id);

  if (!todo) {
    return res.status(404).send("Todo not found");
  }

  if (
    req.user.role !== "admin" &&
    todo.user.toString() !== req.user._id.toString()
  ) {
    return res.status(403).send("Not authorized");
  }

  todo.title = req.body.title || todo.title;
  todo.description = req.body.description || todo.description;
  todo.dueDate = req.body.dueDate || todo.dueDate;
  todo.status = req.body.status || todo.status;
  todo.priority = req.body.priority || todo.priority;

  const updatedTodo = await todo.save();
  res.send(updatedTodo);
};

/* DELETE TODO */
export const deleteTodo = async (req, res) => {
  const todo = await Todo.findById(req.params.id);

  if (!todo) {
    return res.status(404).send("Todo not found");
  }

  if (
    req.user.role !== "admin" &&
    todo.user.toString() !== req.user._id.toString()
  ) {
    return res.status(403).send("Not authorized");
  }

  await todo.deleteOne();
  res.send("Todo deleted successfully");
};
