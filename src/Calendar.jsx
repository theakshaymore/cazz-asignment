import React from "react";
import { format, isSameDay, isWithinInterval } from "date-fns";
import TaskBar from "./TaskBar";

export default function Calendar({
  days,
  today,
  month,
  tasksById,
  visibleTasks,
  selecting,
  onCellMouseDown,
  onCellMouseUp,
  onCellMouseMove,
  dragHandles,
  handleTaskDoubleClick,
}) {
  const dayCellWidth = 100 / 7;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(7, 1fr)",
        background: "#fff",
        borderRadius: 8,
        boxShadow: "0 2px 7px #ececec",
        border: "1px solid #e6e8ef",
        userSelect: "none",
        position: "relative",
      }}
    >
      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
        <div
          key={d}
          style={{
            padding: "10px 0px",
            textAlign: "center",
            fontWeight: "bold",
            background: "#f8fafd",
            borderBottom: "1px solid #e6e8ef",
            fontSize: 15,
            minHeight: 32,
          }}
        >
          {d}
        </div>
      ))}
      {days.map((date, idx) => {
        const isCurrentMonth = date.getMonth() === month;
        const isToday = isSameDay(date, today) && isCurrentMonth;
        let isSelected = false;
        if (selecting.selecting && selecting.start) {
          const a = selecting.start,
            b = selecting.end || selecting.start;
          const startSel = a < b ? a : b,
            endSel = a > b ? a : b;
          isSelected = isWithinInterval(date, {
            start: startSel,
            end: endSel,
          });
        }
        return (
          <div
            key={date.toISOString()}
            onMouseDown={(e) => onCellMouseDown(date, e)}
            onMouseUp={(e) => onCellMouseUp(date, e)}
            onMouseMove={(e) => onCellMouseMove(date, e)}
            style={{
              minHeight: 76,
              border: "1px solid #e6e8ef",
              background: isSelected
                ? "#b3e5fc"
                : isToday
                ? "#fff8e1"
                : isCurrentMonth
                ? "#fff"
                : "#f2f2f2",
              position: "relative",
              cursor: isCurrentMonth ? "pointer" : "default",
              transition: "background 0.08s",
              opacity: isCurrentMonth ? 1 : 0.55,
              boxSizing: "border-box",
              overflow: "visible",
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: isToday ? "#f89b00" : "#8c8c8c",
                position: "absolute",
                top: 8,
                right: 12,
                fontWeight: isToday ? 700 : 400,
              }}
            >
              {date.getDate()}
            </div>
          </div>
        );
      })}
      {/* Render task bars */}
      {visibleTasks.map((task, i) => {
        const allDays = days.map((d) => d.toDateString());
        let startIdx = allDays.indexOf(new Date(task.start).toDateString());
        let endIdx = allDays.indexOf(new Date(task.end).toDateString());

        // Clamp indices so no negative or outside values!
        if (startIdx === -1) startIdx = 0;
        if (endIdx === -1) endIdx = allDays.length - 1;
        if (endIdx < startIdx) return null; // do not render broken ranges

        return (
          <div
            key={task.id}
            style={{
              gridColumn: `${startIdx + 1} / span ${endIdx - startIdx + 1}`,
              position: "relative",
              display: "flex",
              alignItems: "center",
              padding: "0 5px",
            }}
          >
            <TaskBar
              task={task}
              length={endIdx - startIdx + 1}
              onDoubleClick={() => handleTaskDoubleClick(task)}
              draggableProps={dragHandles.getDragProps(task.id, "move")}
              leftHandleProps={dragHandles.getDragProps(task.id, "left")}
              rightHandleProps={dragHandles.getDragProps(task.id, "right")}
              isDragging={dragHandles.isDragging === task.id}
            />
          </div>
        );
      })}
    </div>
  );
}
