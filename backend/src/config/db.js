import dotenv from "dotenv";
import mysql from "mysql2/promise";
import pg from "pg";

dotenv.config();

const DB_NAME = process.env.DB_NAME || "fullstack_student_db";
const isPostgres =
  Boolean(process.env.DATABASE_URL) &&
  /^postgres(ql)?:\/\//i.test(process.env.DATABASE_URL.trim());

let mysqlPool = null;
let pgPool = null;

function getMysqlConfig(includeDatabase = true) {
  if (process.env.DATABASE_URL && !isPostgres) {
    return process.env.DATABASE_URL;
  }
  const config = {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };
  if (process.env.DB_SSL === "true") {
    config.ssl = { rejectUnauthorized: false };
  }
  if (includeDatabase) {
    config.database = DB_NAME;
  }
  return config;
}

function toPgSql(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

export function isDuplicateError(err) {
  return err?.code === "ER_DUP_ENTRY" || err?.code === "23505";
}

export function getPool() {
  if (isPostgres) {
    if (!pgPool) {
      const useSsl =
        process.env.DB_SSL !== "false" &&
        !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL || "");
      pgPool = new pg.Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: useSsl ? { rejectUnauthorized: false } : false,
      });
    }
    return pgPool;
  }

  if (!mysqlPool) {
    mysqlPool = mysql.createPool(getMysqlConfig(true));
  }
  return mysqlPool;
}

export async function dbSelect(sql, params = []) {
  if (isPostgres) {
    const result = await getPool().query(toPgSql(sql), params);
    return result.rows;
  }
  const [rows] = await getPool().query(sql, params);
  return rows;
}

export async function dbExecute(sql, params = [], { returningId = false } = {}) {
  if (isPostgres) {
    const finalSql = returningId ? `${toPgSql(sql)} RETURNING id` : toPgSql(sql);
    const result = await getPool().query(finalSql, params);
    return {
      insertId: returningId ? result.rows[0]?.id : undefined,
      affectedRows: result.rowCount ?? 0,
    };
  }
  const [result] = await getPool().query(sql, params);
  return {
    insertId: result.insertId,
    affectedRows: result.affectedRows ?? 0,
  };
}

export async function initDatabase() {
  if (isPostgres) {
    const pool = getPool();
    await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        roll_number VARCHAR(20) NOT NULL UNIQUE,
        full_name VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL UNIQUE,
        phone VARCHAR(20) NOT NULL,
        department VARCHAR(100) NOT NULL,
        academic_year VARCHAR(30) NOT NULL,
        gpa NUMERIC(4, 2) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await pool.query("SELECT 1 AS ok");
    return pool;
  }

  if (!process.env.DATABASE_URL) {
    const safeDbName = DB_NAME.replace(/[^A-Za-z0-9_]/g, "");
    const bootstrapConn = await mysql.createConnection(getMysqlConfig(false));
    try {
      await bootstrapConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
    } finally {
      await bootstrapConn.end();
    }
  }

  const pool = getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      roll_number VARCHAR(20) NOT NULL UNIQUE,
      full_name VARCHAR(120) NOT NULL,
      email VARCHAR(160) NOT NULL UNIQUE,
      phone VARCHAR(20) NOT NULL,
      department VARCHAR(100) NOT NULL,
      academic_year VARCHAR(30) NOT NULL,
      gpa DECIMAL(4, 2) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query("SELECT 1 AS ok");
  return pool;
}

export async function closePool() {
  if (mysqlPool) {
    await mysqlPool.end();
    mysqlPool = null;
  }
  if (pgPool) {
    await pgPool.end();
    pgPool = null;
  }
}
