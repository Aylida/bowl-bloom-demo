import React from "react";
import "./SectionDivider.css";

const starPath = "M0 -50 C5 -22 22 -5 50 0 C22 5 5 22 0 50 C-5 22 -22 5 -50 0 C-22 -5 -5 -22 0 -50 Z";

export default function SectionDivider({ className = "" }) {
  return (
    <div className={`section-divider ${className}`} aria-hidden="true">
      <span />
      <svg viewBox="0 0 288 100" focusable="false">
        <path d={starPath} transform="translate(49 50) scale(.45)" fill="#2E360E" />
        <path d={starPath} transform="translate(144 50)" fill="currentColor" />
        <path d={starPath} transform="translate(239 50) scale(.45)" fill="#2E360E" />
      </svg>
      <span />
    </div>
  );
}
