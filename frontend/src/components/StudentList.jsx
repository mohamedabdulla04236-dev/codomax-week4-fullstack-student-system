import React, { useState } from "react";

export default function StudentList({ students, loading, editingId, onEdit, onDelete }) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  if (loading) {
    return (
      <div className="empty-state">
        <p>Loading student records from MySQL...</p>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="empty-state">
        <h3>No student records found</h3>
        <p>Register a student on the left or clear your active search filters.</p>
      </div>
    );
  }

  return (
    <>
      <div className="table-wrap">
        <table className="student-table">
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Department &amp; Year</th>
              <th>Contact</th>
              <th>CGPA</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className={editingId === student.id ? "row-editing" : undefined}>
                <td>
                  <span className="roll-pill">{student.rollNumber}</span>
                </td>
                <td>
                  <div className="student-name">{student.fullName}</div>
                </td>
                <td>
                  <div>{student.department}</div>
                  <small className="muted">{student.year}</small>
                </td>
                <td>
                  <div>{student.email}</div>
                  <small className="muted">{student.phone}</small>
                </td>
                <td>{student.gpa !== null && student.gpa !== undefined ? `${student.gpa} / 10` : "—"}</td>
                <td>
                  <div className="action-group">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => onEdit(student)}
                    >
                      Edit
                    </button>
                    {confirmDeleteId === student.id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => {
                            onDelete(student.id);
                            setConfirmDeleteId(null);
                          }}
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-outline"
                        onClick={() => setConfirmDeleteId(student.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mobile-cards">
        {students.map((student) => (
          <article
            key={student.id}
            className={`student-card ${editingId === student.id ? "row-editing" : ""}`}
          >
            <div className="card-top">
              <span className="roll-pill">{student.rollNumber}</span>
              <span className="year-badge">{student.year}</span>
            </div>
            <h3>{student.fullName}</h3>
            <p className="card-dept">{student.department}</p>
            <dl className="card-meta">
              <div>
                <dt>Email</dt>
                <dd>{student.email}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{student.phone}</dd>
              </div>
              <div>
                <dt>CGPA</dt>
                <dd>{student.gpa !== null && student.gpa !== undefined ? `${student.gpa} / 10` : "—"}</dd>
              </div>
            </dl>
            <div className="action-group">
              <button type="button" className="btn btn-sm btn-outline" onClick={() => onEdit(student)}>
                Edit
              </button>
              {confirmDeleteId === student.id ? (
                <>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => {
                      onDelete(student.id);
                      setConfirmDeleteId(null);
                    }}
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => setConfirmDeleteId(null)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-sm btn-danger-outline"
                  onClick={() => setConfirmDeleteId(student.id)}
                >
                  Delete
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
