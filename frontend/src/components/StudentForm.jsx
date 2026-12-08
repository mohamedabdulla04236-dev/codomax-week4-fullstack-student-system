import React, { useEffect, useState } from "react";
import { DEPARTMENTS, YEARS, validateStudentForm } from "../utils/validation";

const EMPTY_FORM = {
  rollNumber: "",
  fullName: "",
  email: "",
  phone: "",
  department: "",
  year: "",
  gpa: "",
};

export default function StudentForm({ editingStudent, saving, onSave, onCancelEdit }) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (editingStudent) {
      setFormData({
        rollNumber: editingStudent.rollNumber || "",
        fullName: editingStudent.fullName || "",
        email: editingStudent.email || "",
        phone: editingStudent.phone || "",
        department: editingStudent.department || "",
        year: editingStudent.year || "",
        gpa: editingStudent.gpa ?? "",
      });
      setErrors({});
      setServerError("");
      setSuccessMsg("");
    } else {
      setFormData(EMPTY_FORM);
    }
  }, [editingStudent]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (serverError) setServerError("");
    if (successMsg) setSuccessMsg("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateStudentForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setServerError("");
      setSuccessMsg("");
      return;
    }

    try {
      await onSave({
        rollNumber: formData.rollNumber.trim().toUpperCase(),
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        department: formData.department,
        year: formData.year,
        gpa: formData.gpa === "" ? null : Number(formData.gpa),
      });
      setSuccessMsg(
        editingStudent
          ? `Updated ${formData.fullName.trim()} in MySQL.`
          : `Registered ${formData.fullName.trim()} in MySQL.`
      );
      setFormData(EMPTY_FORM);
      setErrors({});
      setServerError("");
    } catch (err) {
      if (err.details) setErrors(err.details);
      setServerError(err.message || "Unable to save student.");
      setSuccessMsg("");
    }
  };

  return (
    <section className="panel form-panel" aria-labelledby="form-heading">
      <div className="panel-header">
        <h2 id="form-heading">{editingStudent ? "Edit Student" : "Register Student"}</h2>
        {editingStudent && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onCancelEdit}>
            Cancel Edit
          </button>
        )}
      </div>

      <form className="student-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="rollNumber">Roll Number *</label>
            <input
              id="rollNumber"
              name="rollNumber"
              type="text"
              placeholder="e.g. CS2026-01"
              value={formData.rollNumber}
              onChange={handleChange}
            />
            {errors.rollNumber && <span className="error-text">{errors.rollNumber}</span>}
          </div>

          <div className="field">
            <label htmlFor="fullName">Full Name *</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="e.g. Mohamed Abdulla A"
              value={formData.fullName}
              onChange={handleChange}
            />
            {errors.fullName && <span className="error-text">{errors.fullName}</span>}
          </div>

          <div className="field">
            <label htmlFor="email">Email Address *</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="student@university.edu"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="phone">Phone Number *</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="e.g. 9876543210"
              value={formData.phone}
              onChange={handleChange}
            />
            {errors.phone && <span className="error-text">{errors.phone}</span>}
          </div>

          <div className="field">
            <label htmlFor="department">Department *</label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
            >
              <option value="">Select Department</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && <span className="error-text">{errors.department}</span>}
          </div>

          <div className="field">
            <label htmlFor="year">Academic Year *</label>
            <select id="year" name="year" value={formData.year} onChange={handleChange}>
              <option value="">Select Year</option>
              {YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            {errors.year && <span className="error-text">{errors.year}</span>}
          </div>

          <div className="field">
            <label htmlFor="gpa">CGPA (Optional, 0–10)</label>
            <input
              id="gpa"
              name="gpa"
              type="number"
              step="0.01"
              min="0"
              max="10"
              placeholder="e.g. 8.85"
              value={formData.gpa}
              onChange={handleChange}
            />
            {errors.gpa && <span className="error-text">{errors.gpa}</span>}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : editingStudent ? "Update Student" : "Register Student"}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            disabled={saving}
            onClick={() => {
              setFormData(EMPTY_FORM);
              setErrors({});
              setServerError("");
              setSuccessMsg("");
              if (editingStudent) onCancelEdit();
            }}
          >
            Reset
          </button>
        </div>

        {serverError && (
          <p className="error-banner" role="alert">
            {serverError}
          </p>
        )}
        {successMsg && (
          <p className="status-banner" role="status" aria-live="polite">
            {successMsg}
          </p>
        )}
      </form>
    </section>
  );
}
