import { dbExecute, dbSelect, isDuplicateError } from "../config/db.js";
import { mapStudentRow, validateStudentPayload } from "../utils/studentValidator.js";

const ORDER_BY_MAP = {
  newest: "id DESC",
  "name-asc": "full_name ASC",
  "roll-asc": "roll_number ASC",
};

export async function healthCheck(_req, res, next) {
  try {
    await dbSelect("SELECT 1 AS ok");
    res.json({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}

export async function listStudents(req, res, next) {
  try {
    const q = String(req.query.q ?? "").trim();
    const department = String(req.query.department ?? "").trim();
    const sortKey = String(req.query.sort ?? "newest");
    const orderBy = ORDER_BY_MAP[sortKey] || ORDER_BY_MAP.newest;

    const conditions = [];
    const params = [];

    if (department && department.toUpperCase() !== "ALL") {
      conditions.push("department = ?");
      params.push(department);
    }

    if (q) {
      const like = `%${q.toLowerCase()}%`;
      conditions.push(
        "(LOWER(roll_number) LIKE ? OR LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(phone) LIKE ? OR LOWER(department) LIKE ?)"
      );
      params.push(like, like, like, like, like);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = await dbSelect(
      `SELECT id, roll_number, full_name, email, phone, department, academic_year, gpa, created_at, updated_at
       FROM students
       ${whereClause}
       ORDER BY ${orderBy}`,
      params
    );

    const statsRows = await dbSelect(
      "SELECT COUNT(*) AS total, COUNT(DISTINCT department) AS departments, ROUND(AVG(gpa), 2) AS avg_gpa FROM students"
    );

    res.json({
      count: rows.length,
      stats: {
        total: Number(statsRows[0]?.total || 0),
        departments: Number(statsRows[0]?.departments || 0),
        avgGpa:
          statsRows[0]?.avg_gpa === null || statsRows[0]?.avg_gpa === undefined
            ? null
            : Number(statsRows[0].avg_gpa),
      },
      students: rows.map(mapStudentRow),
    });
  } catch (err) {
    next(err);
  }
}

export async function getStudentById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const rows = await dbSelect(
      `SELECT id, roll_number, full_name, email, phone, department, academic_year, gpa, created_at, updated_at
       FROM students
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Student not found." });
    }

    res.json({ student: mapStudentRow(rows[0]) });
  } catch (err) {
    next(err);
  }
}

export async function createStudent(req, res, next) {
  try {
    const validation = validateStudentPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        error: "Validation failed.",
        details: validation.errors,
      });
    }

    const { rollNumber, fullName, email, phone, department, year, gpa } = validation.data;

    const result = await dbExecute(
      `INSERT INTO students (roll_number, full_name, email, phone, department, academic_year, gpa)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [rollNumber, fullName, email, phone, department, year, gpa],
      { returningId: true }
    );

    const rows = await dbSelect(
      `SELECT id, roll_number, full_name, email, phone, department, academic_year, gpa, created_at, updated_at
       FROM students
       WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      message: "Student registered successfully.",
      student: mapStudentRow(rows[0]),
    });
  } catch (err) {
    if (isDuplicateError(err)) {
      return res.status(409).json({
        error: "A student with this roll number or email already exists.",
      });
    }
    next(err);
  }
}

export async function updateStudent(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const validation = validateStudentPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        error: "Validation failed.",
        details: validation.errors,
      });
    }

    const { rollNumber, fullName, email, phone, department, year, gpa } = validation.data;

    const result = await dbExecute(
      `UPDATE students
       SET roll_number = ?, full_name = ?, email = ?, phone = ?, department = ?, academic_year = ?, gpa = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [rollNumber, fullName, email, phone, department, year, gpa, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Student not found." });
    }

    const rows = await dbSelect(
      `SELECT id, roll_number, full_name, email, phone, department, academic_year, gpa, created_at, updated_at
       FROM students
       WHERE id = ?`,
      [id]
    );

    res.json({
      message: "Student updated successfully.",
      student: mapStudentRow(rows[0]),
    });
  } catch (err) {
    if (isDuplicateError(err)) {
      return res.status(409).json({
        error: "Another student already uses that roll number or email.",
      });
    }
    next(err);
  }
}

export async function deleteStudent(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const result = await dbExecute("DELETE FROM students WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Student not found." });
    }

    res.json({ message: "Student deleted successfully.", id });
  } catch (err) {
    next(err);
  }
}
