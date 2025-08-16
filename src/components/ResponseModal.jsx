import React, { useEffect } from "react";
import {
  FaTimes,
  FaCheckCircle,
  FaInfoCircle,
  FaExclamationTriangle,
  FaTimesCircle,
} from "react-icons/fa";

const typeStyles = {
  success: {
    bar: "bg-green-600",
    text: "text-green-700",
    icon: <FaCheckCircle />,
  },
  error: { bar: "bg-red-600", text: "text-red-700", icon: <FaTimesCircle /> },
  info: { bar: "bg-blue-600", text: "text-blue-700", icon: <FaInfoCircle /> },
  warning: {
    bar: "bg-yellow-600",
    text: "text-yellow-700",
    icon: <FaExclamationTriangle />,
  },
  confirm: {
    bar: "bg-amber-600",
    text: "text-amber-700",
    icon: <FaExclamationTriangle />,
  },
};

const posClasses = {
  "top-right": "top-4 right-4",
  "top-left": "top-4 left-4",
  "bottom-right": "bottom-4 right-4",
  "bottom-left": "bottom-4 left-4",
};

export default function ResponseModal({
  open,
  type = "info",
  title = "",
  message = "",
  duration = 1500,
  position = "top-right",
  onClose,
  onConfirm,
  confirmText = "Yes",
  cancelText = "No",
  destructive = false,
}) {
  useEffect(() => {
    if (!open) return;
    if (type === "confirm") return;
    if (duration == null) return;
    const id = setTimeout(() => onClose?.(), duration);
    return () => clearTimeout(id);
  }, [open, duration, type, onClose]);

  if (!open) return null;

  const t = typeStyles[type] || typeStyles.info;
  const pos = posClasses[position] || posClasses["top-right"];

  return (
    <div className={`fixed z-[9999] ${pos} w-80`}>
      <div className="relative bg-white shadow-xl rounded-lg border border-gray-200 overflow-hidden">
        {/* Accent bar */}
        <div className={`h-1 w-full ${t.bar}`} />

        {/* Header */}
        <div className="flex items-start gap-3 p-3">
          <div className={`${t.text} mt-1`}>{t.icon}</div>
          <div className="flex-1">
            <div className={`text-sm font-semibold ${t.text}`}>
              {type === "confirm" && !title
                ? "Please Confirm"
                : title || type[0].toUpperCase() + type.slice(1)}
            </div>
            {message ? (
              <div className="text-sm text-gray-800 whitespace-pre-line mt-1">
                {typeof message === "string" ? message : String(message)}
              </div>
            ) : null}
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <FaTimes />
          </button>
        </div>

        {/* Confirm actions */}
        {type === "confirm" && (
          <div className="flex justify-end gap-2 px-3 pb-3">
            <button
              onClick={onClose}
              className="px-3 py-1 rounded bg-gray-200 text-gray-800 hover:bg-gray-300"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className={`px-3 py-1 rounded text-white ${
                destructive
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {confirmText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
