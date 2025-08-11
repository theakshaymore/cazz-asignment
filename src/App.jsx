import React, { useState, useRef } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameDay,
  isWithinInterval,
} from "date-fns";
import { DndContext } from "@dnd-kit/core";
import Calendar from "./Calendar.jsx";
import Modal from "./Modal.jsx";
import FilterPanel from "./FilterPanel.jsx";
import { CATEGORIES } from "./utils";

// Utility to generate days for current grid
function getMonthDays(year, month) {
  const startDate = startOfWeek(startOfMonth(new Date(year, month)));
  const endDate = endOfWeek(endOfMonth(new Date(year, month)));
  let days = [];
  let day = startDate;
  while (day <= endDate) {
    days.push(new Date(day)); // Ensure new instance
    day = addDays(day, 1);
  }
  return days;
}

function clampDate(date, min, max) {
  return date < min ? min : date > max ? max : date;
}

export default function App() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({
    categories: [...CATEGORIES],
    range: 0,
    search: "",
  });
  const [modal, setModal] = useState({
    open: false,
    start: null,
    end: null,
    editing: null,
    name: null,
    category: null,
  });
  // For selecting with Shift+Drag
  const [selecting, setSelecting] = useState({
    selecting: false,
    start: null,
    end: null,
  });

  // === DnD-kit drag state & handlers ===
  const draggingTask = useRef(null);
  const [isDragging, setIsDragging] = useState(null);

  function getMonthRange() {
    const min = startOfWeek(startOfMonth(new Date(year, month)));
    const max = endOfWeek(endOfMonth(new Date(year, month)));
    return { min, max };
  }
  const days = getMonthDays(year, month);

  // Filtering
  const filteredTasks = tasks.filter((task) => {
    if (!filters.categories.includes(task.category)) return false;
    if (filters.range) {
      const monthStart = startOfMonth(new Date(year, month));
      const rangeEnd = addDays(monthStart, 7 * filters.range);
      if (
        !(
          isWithinInterval(new Date(task.start), {
            start: monthStart,
            end: rangeEnd,
          }) ||
          isWithinInterval(new Date(task.end), {
            start: monthStart,
            end: rangeEnd,
          })
        )
      )
        return false;
    }
    if (!task.name.toLowerCase().includes(filters.search.toLowerCase()))
      return false;
    return true;
  });

  // === Selection logic: Shift+Drag to create task ===
  function onCellMouseDown(date, e) {
    if (!e.shiftKey) return;
    setSelecting({ selecting: true, start: date, end: date });
  }
  function onCellMouseMove(date, e) {
    if (selecting.selecting) {
      setSelecting((sel) => ({ ...sel, end: date }));
    }
  }
  function onCellMouseUp(date, e) {
    if (selecting.selecting) {
      setModal({
        open: true,
        start: selecting.start,
        end: date,
        editing: null,
        name: null,
        category: null,
      });
      setSelecting({ selecting: false, start: null, end: null });
    }
  }

  // Modal callbacks
  function onModalSave(name, category) {
    // Normalize start/end date to midnight to avoid time mismatches in filtering
    const startDate = new Date(modal.start);
    const endDate = new Date(modal.end);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    if (modal.editing == null) {
      const newTask = {
        id: Date.now() + Math.random(),
        name,
        category,
        start: startDate < endDate ? startDate : endDate,
        end: startDate > endDate ? startDate : endDate,
      };

      setTasks((ts) => [...ts, newTask]);

      // ✅ Reset filters so the new task will be visible
      setFilters({
        categories: [...CATEGORIES], // show all categories
        range: 0, // full range
        search: "", // clear search
      });
    } else {
      setTasks((ts) =>
        ts.map((t) =>
          t.id === modal.editing
            ? {
                ...t,
                name,
                category,
                start: startDate < endDate ? startDate : endDate,
                end: startDate > endDate ? startDate : endDate,
              }
            : t
        )
      );
    }

    setModal({
      open: false,
      start: null,
      end: null,
      editing: null,
      name: null,
      category: null,
    });
  }

  function handleTaskDoubleClick(task) {
    setModal({
      open: true,
      start: new Date(task.start),
      end: new Date(task.end),
      editing: task.id,
      name: task.name,
      category: task.category,
    });
  }

  // Filter panel
  function toggleCategory(cat) {
    setFilters((f) =>
      f.categories.includes(cat)
        ? { ...f, categories: f.categories.filter((c) => c !== cat) }
        : { ...f, categories: [...f.categories, cat] }
    );
  }
  function setRange(r) {
    setFilters((f) => ({ ...f, range: r }));
  }
  function setSearch(v) {
    setFilters((f) => ({ ...f, search: v }));
  }

  // ==== DnD logic ====
  function getTaskById(id) {
    return tasks.find((t) => t.id === id);
  }
  function getDragProps(taskId, handle) {
    return {
      tabIndex: 0,
      style: { outline: "none" },
      draggable: "true",
      onDragStart: (e) => {
        draggingTask.current = { id: taskId, handle };
        setIsDragging(taskId);
        e.dataTransfer.effectAllowed = "move";
        e.stopPropagation();
      },
      onDragEnd: (e) => {
        draggingTask.current = null;
        setIsDragging(null);
        e.preventDefault();
      },
      onMouseDown: (e) => {
        draggingTask.current = { id: taskId, handle };
        setIsDragging(taskId);
        e.stopPropagation();
      },
    };
  }
  function handleDnDEnd(evt) {
    // `evt` is not used in this wire-up; actual DnD handled by pointer up on day cells for this simplified demo
    setIsDragging(null);
    draggingTask.current = null;
  }
  // === Mouse up on day = finish drag move/resize ===
  function onDayCellPointerUpForDnD(date) {
    if (!draggingTask.current) return;
    const { id, handle } = draggingTask.current;
    const task = getTaskById(id);
    if (!task) return;
    if (handle === "move") {
      // Move keeps duration
      const len =
        (new Date(task.end) - new Date(task.start)) / (1000 * 3600 * 24);
      const newStart = date;
      const newEnd = addDays(new Date(newStart), len);
      setTasks((ts) =>
        ts.map((t) =>
          t.id === id
            ? {
                ...t,
                start: newStart,
                end: newEnd,
              }
            : t
        )
      );
    } else if (handle === "left") {
      // Resize left (start)
      if (date > new Date(task.end)) return;
      setTasks((ts) =>
        ts.map((t) =>
          t.id === id
            ? {
                ...t,
                start: clampDate(date, ...Object.values(getMonthRange())),
              }
            : t
        )
      );
    } else if (handle === "right") {
      // Resize right (end)
      if (date < new Date(task.start)) return;
      setTasks((ts) =>
        ts.map((t) =>
          t.id === id
            ? { ...t, end: clampDate(date, ...Object.values(getMonthRange())) }
            : t
        )
      );
    }
    setIsDragging(null);
    draggingTask.current = null;
  }

  // === Pass drag props for each TaskBar ===
  const dragHandles = {
    isDragging,
    getDragProps,
  };

  // When pointer up on a day: if dragging task, finish drag-action
  function onCellMouseUp(date, e) {
    if (isDragging && draggingTask.current) {
      onDayCellPointerUpForDnD(date);
    } else if (selecting.selecting) {
      // Create-mode
      setModal({
        open: true,
        start: selecting.start,
        end: date,
        editing: null,
        name: null,
        category: null,
      });
      setSelecting({ selecting: false, start: null, end: null });
    }
  }

  return (
    <DndContext onDragEnd={handleDnDEnd}>
      <div style={{ display: "flex", fontFamily: "Arial", minHeight: "100vh" }}>
        {/* Side filter panel */}
        <FilterPanel
          filters={filters}
          toggleCategory={toggleCategory}
          setRange={setRange}
          setSearch={setSearch}
        />
        {/* Main calendar section */}
        <div style={{ flex: 1, padding: 26, background: "#f4f8fb" }}>
          <div
            style={{ display: "flex", alignItems: "center", marginBottom: 10 }}
          >
            <button onClick={() => setMonth((m) => (m === 0 ? 11 : m - 1))}>
              &lt;
            </button>
            <h2 style={{ margin: "0 16px", flex: 1, textAlign: "center" }}>
              {format(new Date(year, month), "MMMM yyyy")}
            </h2>
            <button onClick={() => setMonth((m) => (m === 11 ? 0 : m + 1))}>
              &gt;
            </button>
          </div>
          <Calendar
            days={days}
            today={today}
            month={month}
            visibleTasks={filteredTasks}
            tasksById={tasks.reduce((acc, t) => {
              acc[t.id] = t;
              return acc;
            }, {})}
            selecting={selecting}
            onCellMouseDown={onCellMouseDown}
            onCellMouseUp={onCellMouseUp}
            onCellMouseMove={onCellMouseMove}
            dragHandles={dragHandles}
            handleTaskDoubleClick={handleTaskDoubleClick}
          />
        </div>
        {/* Modal */}
        {modal.open && (
          <Modal
            open={modal.open}
            start={modal.start}
            end={modal.end}
            defaultName={modal.name}
            defaultCategory={modal.category}
            onSave={onModalSave}
            onClose={() => setModal({ open: false })}
          />
        )}
      </div>
    </DndContext>
  );
}
