import express from "express";
import {
  addTask,
  getTasks,
  getSingleTask,
  updateTask,
  deleteTask
} from "../controllers/taskController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, addTask);
router.get("/", verifyToken, getTasks);
router.get("/:id", verifyToken, getSingleTask);
router.put("/:id", verifyToken, updateTask);
router.delete("/:id", verifyToken, deleteTask);

export default router;