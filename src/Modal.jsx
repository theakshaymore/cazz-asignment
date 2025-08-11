import React, { useState } from "react";
import { format } from "date-fns";
import { CATEGORIES } from "./utils";

export default function Modal({
  open,
  start,
  end,
  onSave,
  onClose,
  defaultName,
  defaultCategory,
}) {
  const [name, setName] = useState(defaultName || "");
  const [category, setCategory] = useState(defaultCategory || CATEGORIES[0]);
  if (!open || !start || !end) return null;
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.16)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 8,
          minWidth: 320,
          maxWidth: 340,
          boxShadow: "0 6px 22px #8884",
          padding: 28,
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ margin: "0 0 8px 0" }}>
          {defaultName ? "Edit Task" : "Create Task"}
        </h3>
        <label>
          Name
          <input
            value={name}
            autoFocus
            style={{ width: "100%", margin: "6px 0", padding: 7, fontSize: 16 }}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder="Task name"
          />
        </label>
        <label>
          Category
          <select
            style={{
              width: "100%",
              margin: "7px 0 18px 0",
              padding: 6,
              fontSize: 15,
            }}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <div style={{ margin: "14px 0" }}>
          {format(start, "MMM d")} &rarr; {format(end, "MMM d")}
        </div>
        <div style={{ textAlign: "right" }}>
          <button onClick={onClose} style={{ marginRight: 15 }}>
            Cancel
          </button>
          <button
            style={{
              background: "#386be9",
              color: "#fff",
              borderRadius: 5,
              padding: "8px 14px",
              fontWeight: 500,
              border: "none",
            }}
            disabled={!name.trim()}
            onClick={() => onSave(name, category)}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
