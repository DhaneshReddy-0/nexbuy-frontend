import React, { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext();

const ICONS = { success: "✓", error: "✕", info: "ℹ", cart: "🛒", heart: "♥", points: "⭐" };
const COLORS = {
  success: "var(--green)", error: "var(--rose)", info: "var(--accent2)",
  cart: "var(--teal)", heart: "var(--rose)", points: "var(--amber)"
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="toast-wrap">
        {toasts.map(t => (
          <div key={t.id} className="toast" style={{ borderLeft: `3px solid ${COLORS[t.type] || COLORS.success}` }}>
            <span className="toast-icon" style={{ color: COLORS[t.type] }}>{ICONS[t.type] || ICONS.success}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
export default ToastProvider;
