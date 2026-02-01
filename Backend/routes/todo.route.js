import express from "express";
import {
  createTodo,
  getMyTodos,
  getAllTodos,
  updateTodo,
  deleteTodo,
} from "../controllers/todo.controller.js";
import protect from "../middleware/auth.middleware.js";

const router = express.Router();

// User routes
router.post("/", protect, createTodo);
router.get("/my", protect, getMyTodos);

// Admin route
router.get("/", protect, getAllTodos);

router.put("/:id", protect, updateTodo);
router.delete("/:id", protect, deleteTodo);

export default router;
