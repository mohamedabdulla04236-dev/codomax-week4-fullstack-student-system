import React, { useCallback, useEffect, useState } from "react";
import {
  createStudent,
  deleteStudent,
  fetchHealth,
  fetchStudents,
  updateStudent,
} from "./api/studentApi";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import StudentForm from "./components/StudentForm";
import StudentList from "./components/StudentList";

export default function App() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total: 0, departments: 0, avgGpa: null });
  const [dbConnected, setDbConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [health, listData] = await Promise.all([
        fetchHealth(),
        fetchStudents({ q: searchQuery, department: departmentFilter, sort: sortBy }),
      ]);
      setDbConnected(health.database === "connected");
      setStudents(listData.students || []);
      setStats(listData.stats || { total: 0, departments: 0, avgGpa: null });
    } catch (err) {
      setDbConnected(false);
      setLoadError(err.message || "Failed to connect to the backend API.");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, departmentFilter, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, payload);
        setEditingStudent(null);
      } else {
        await createStudent(payload);
      }
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteStudent(id);
      if (editingStudent?.id === id) setEditingStudent(null);
      await loadData();
    } catch (err) {
      setLoadError(err.message || "Failed to delete student.");
    }
  };

  return (
    <div className="app-shell">
      <Header stats={stats} dbConnected={dbConnected} />

      <main className="container main-layout">
        <StudentForm
          editingStudent={editingStudent}
          saving={saving}
          onSave={handleSave}
          onCancelEdit={() => setEditingStudent(null)}
        />

        <section className="panel directory-panel" aria-labelledby="directory-heading">
          <div className="panel-header">
            <h2 id="directory-heading">Student Directory</h2>
            <div className="header-actions">
              <span className="count-badge">{students.length} shown</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={loadData}>
                Refresh
              </button>
            </div>
          </div>

          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            departmentFilter={departmentFilter}
            onDepartmentChange={setDepartmentFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          {loadError && (
            <div className="error-banner" role="alert">
              {loadError}
            </div>
          )}

          <StudentList
            students={students}
            loading={loading}
            editingId={editingStudent?.id || null}
            onEdit={setEditingStudent}
            onDelete={handleDelete}
          />
        </section>
      </main>
    </div>
  );
}
