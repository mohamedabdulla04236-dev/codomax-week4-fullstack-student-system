import { Router } from "express";
import {
  createStudent,
  deleteStudent,
  getStudentById,
  healthCheck,
  listStudents,
  updateStudent,
} from "../controllers/studentController.js";

const router = Router();

router.get("/health", healthCheck);
router.get("/students", listStudents);
router.get("/students/:id", getStudentById);
router.post("/students", createStudent);
router.put("/students/:id", updateStudent);
router.delete("/students/:id", deleteStudent);

export default router;
