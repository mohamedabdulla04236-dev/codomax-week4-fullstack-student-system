import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import app from "../src/app.js";
import { closePool, getPool, initDatabase } from "../src/config/db.js";

let server;
let baseUrl;
let createdId;

describe("Week 4 Full Stack Backend API (MySQL)", () => {
  before(async () => {
    await initDatabase();
    await getPool().query("DELETE FROM students WHERE roll_number LIKE 'FS-TEST-%'");

    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await getPool().query("DELETE FROM students WHERE roll_number LIKE 'FS-TEST-%'");
    await closePool();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("verifies database health endpoint", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.database, "connected");
  });

  it("supports full CRUD and search workflow", async () => {
    const createRes = await fetch(`${baseUrl}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "FS-TEST-01",
        fullName: "Mohamed Abdulla",
        email: "fstest01@example.edu",
        phone: "9876543210",
        department: "Cybersecurity",
        year: "3rd Year",
        gpa: 9.1,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    createdId = created.student.id;

    const searchRes = await fetch(`${baseUrl}/api/students?q=FS-TEST-01&sort=name-asc`);
    assert.equal(searchRes.status, 200);
    const listed = await searchRes.json();
    assert.equal(listed.students.length, 1);
    assert.ok(listed.stats.total >= 1);

    const updateRes = await fetch(`${baseUrl}/api/students/${createdId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "FS-TEST-01",
        fullName: "Mohamed Abdulla A",
        email: "fstest01@example.edu",
        phone: "9876543210",
        department: "Computer Science",
        year: "4th Year",
        gpa: 9.35,
      }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.student.fullName, "Mohamed Abdulla A");

    const delRes = await fetch(`${baseUrl}/api/students/${createdId}`, { method: "DELETE" });
    assert.equal(delRes.status, 200);
  });
});
