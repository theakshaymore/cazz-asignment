import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { getCategoryColor } from "./utils";
// All drag handling is in parent (App), this is presentation + source

export default function TaskBar({
  task,
  startIdx,
  length,
  onDoubleClick,
  draggableProps,
  leftHandleProps,
  rightHandleProps,
  isDragging,
}) {
  return (
    <div
      {...draggableProps}
      style={{
        width: "100%", // span full width of grid column
        position: "relative", // relative to the grid cell span wrapper
        minHeight: 32,
        background: getCategoryColor(task.category),
        zIndex: isDragging ? 12 : 3,
        display: "flex",
        alignItems: "center",
        borderRadius: 7,
        border: "2px solid #e2e2e2",
        boxShadow: isDragging
          ? "0 3px 12px #bcf7"
          : "0 1px 6px rgba(70,70,70,0.05)",
        fontWeight: 600,
        fontSize: 15,
        cursor: "grab",
        overflow: "hidden",
        opacity: isDragging ? 0.65 : 1,
      }}
      onDoubleClick={onDoubleClick}
    >
      {/* Left resize handle */}
      <div
        {...leftHandleProps}
        style={{
          cursor: "ew-resize",
          width: 8,
          height: "86%",
          background: "#bbb6",
          borderTopLeftRadius: 7,
          borderBottomLeftRadius: 7,
          marginRight: 2,
        }}
        title="Drag to resize start"
      ></div>
      {/* Label */}
      <div
        style={{
          flex: 1,
          overflow: "hidden",
          textOverflow: "ellipsis",
          paddingLeft: 8,
          userSelect: "none",
        }}
      >
        <span>{task.name}</span>
        <span style={{ marginLeft: 7, fontWeight: 400, fontSize: 13 }}>
          {task.category}
        </span>
      </div>
      {/* Right resize handle */}
      <div
        {...rightHandleProps}
        style={{
          cursor: "ew-resize",
          width: 8,
          height: "86%",
          background: "#bbb6",
          borderTopRightRadius: 7,
          borderBottomRightRadius: 7,
          marginLeft: 2,
        }}
        title="Drag to resize end"
      ></div>
    </div>
  );
}
