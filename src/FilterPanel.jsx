import React from "react";
import { CATEGORIES } from "./utils";

export default function FilterPanel({
  filters,
  toggleCategory,
  setRange,
  setSearch,
}) {
  return (
    <div
      style={{
        width: 250,
        padding: 21,
        borderRight: "1px solid #eee",
        background: "#fafbff",
        minHeight: "100vh",
      }}
    >
      <h2 style={{ fontWeight: 700 }}>Task Planner</h2>
      <h4>Filters</h4>
      <div style={{ marginBottom: 8 }}>
        <b>Category</b>
        {CATEGORIES.map((cat) => (
          <div key={cat}>
            <label>
              <input
                type="checkbox"
                checked={filters.categories.includes(cat)}
                onChange={() => toggleCategory(cat)}
              />{" "}
              {cat}
            </label>
          </div>
        ))}
      </div>
      <div style={{ margin: "12px 0" }}>
        <b>Time Range</b>
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <label>
              <input
                type="radio"
                name="week-range"
                checked={filters.range === i}
                onChange={() => setRange(i)}
              />
              {i === 0 ? "All" : `Within ${i} week${i > 1 ? "s" : ""}`}
            </label>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <input
          type="text"
          placeholder="Search by name"
          style={{ width: "100%", padding: 6 }}
          value={filters.search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div style={{ fontSize: 13, color: "#777", marginTop: 22 }}>
        <div>
          <b>Tips:</b>
          <ul style={{ marginLeft: -20, marginTop: 5 }}>
            <li>Shift + drag to create task</li>
            <li>Drag task to move</li>
            <li>Drag task edge to resize</li>
            <li>Double-click to edit</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
