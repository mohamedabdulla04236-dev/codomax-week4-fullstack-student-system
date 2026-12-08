import { describe, expect, it } from "vitest";
import { validateStudentForm } from "./validation";

describe("Full Stack Frontend Validation", () => {
  it("passes on valid student input", () => {
    const errors = validateStudentForm({
      rollNumber: "CS2026-01",
      fullName: "Mohamed Abdulla",
      email: "abdulla@example.edu",
      phone: "9876543210",
      department: "Cybersecurity",
      year: "3rd Year",
      gpa: "9.2",
    });
    expect(errors).toEqual({});
  });

  it("flags invalid fields", () => {
    const errors = validateStudentForm({
      rollNumber: "1",
      fullName: "A",
      email: "bad",
      phone: "123",
      department: "",
      year: "",
      gpa: "12",
    });
    expect(Object.keys(errors)).toHaveLength(7);
  });
});
