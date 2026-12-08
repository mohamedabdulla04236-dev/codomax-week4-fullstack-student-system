import React from "react";

export default function Header({ stats, dbConnected }) {
  return (
    <header className="app-header">
      <div className="container header-content">
        <div>
          <div className="badge-row">
            <span className="eyebrow">Module 04 · Full Stack System</span>
            <span className={`db-pill ${dbConnected ? "ok" : "warn"}`}>
              {dbConnected ? "Database Connected" : "Checking Backend..."}
            </span>
          </div>
          <h1>Student Management System</h1>
          <p className="subtitle">
            React.js frontend integrated with Node.js, Express.js REST APIs, and a MySQL database.
          </p>
        </div>

        <div className="stats-row" aria-label="Database summary metrics">
          <div className="stat-card">
            <span className="stat-number">{stats.total}</span>
            <span className="stat-label">Total Students</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.departments}</span>
            <span className="stat-label">Departments</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.avgGpa ?? "—"}</span>
            <span className="stat-label">Avg CGPA</span>
          </div>
        </div>
      </div>
    </header>
  );
}
