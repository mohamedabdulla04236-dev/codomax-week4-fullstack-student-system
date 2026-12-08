import React from "react";
import { DEPARTMENTS } from "../utils/validation";

export default function SearchBar({
  searchQuery,
  onSearchChange,
  departmentFilter,
  onDepartmentChange,
  sortBy,
  onSortChange,
}) {
  return (
    <div className="toolbar" role="search" aria-label="Search and filter students">
      <input
        type="search"
        aria-label="Search students"
        placeholder="Search by roll no, name, email, phone..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <select
        aria-label="Filter by department"
        value={departmentFilter}
        onChange={(e) => onDepartmentChange(e.target.value)}
      >
        <option value="ALL">All Departments</option>
        {DEPARTMENTS.map((dept) => (
          <option key={dept} value={dept}>
            {dept}
          </option>
        ))}
      </select>

      <select aria-label="Sort students" value={sortBy} onChange={(e) => onSortChange(e.target.value)}>
        <option value="newest">Newest First</option>
        <option value="name-asc">Name (A–Z)</option>
        <option value="roll-asc">Roll Number</option>
      </select>
    </div>
  );
}
