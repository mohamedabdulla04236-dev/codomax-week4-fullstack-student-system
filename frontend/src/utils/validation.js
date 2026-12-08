export const DEPARTMENTS = [
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Mechanical Engineering",
  "Cybersecurity",
  "Data Science",
];

export const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

export function validateStudentForm(formData) {
  const errors = {};
  const rollNumber = (formData.rollNumber || "").trim();
  const fullName = (formData.fullName || "").trim();
  const email = (formData.email || "").trim().toLowerCase();
  const phone = (formData.phone || "").trim();
  const department = (formData.department || "").trim();
  const year = (formData.year || "").trim();
  const gpaRaw = String(formData.gpa ?? "").trim();

  if (!/^[A-Za-z0-9-]{3,20}$/.test(rollNumber)) {
    errors.rollNumber = "Roll number must be 3–20 alphanumeric characters or hyphens.";
  }

  if (fullName.length < 3 || !/^[A-Za-z.\s'-]+$/.test(fullName)) {
    errors.fullName = "Enter a valid full name (at least 3 letters).";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  const digitsOnly = phone.replace(/[\s+-]/g, "");
  if (!/^\d{10,13}$/.test(digitsOnly)) {
    errors.phone = "Enter a valid 10 to 13 digit phone number.";
  }

  if (!department) {
    errors.department = "Please select a department.";
  }

  if (!year) {
    errors.year = "Please select an academic year.";
  }

  if (gpaRaw !== "") {
    const gpaNum = Number(gpaRaw);
    if (Number.isNaN(gpaNum) || gpaNum < 0 || gpaNum > 10) {
      errors.gpa = "CGPA must be a number between 0.0 and 10.0.";
    }
  }

  return errors;
}
