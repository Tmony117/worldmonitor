import { useEffect, useState } from "react";

const KEY = "afrimin.theme.preference";
const EVENT_NAME = "afrimin-theme-change";

export function useTheme() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "dark";
    const saved = localStorage.getItem(KEY);
    if (saved === "dark" || saved === "light") return saved;
    // Default to system preference
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Synchronize with external updates (like multiple useTheme calls on the same page)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleSync = () => {
      const saved = localStorage.getItem(KEY);
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
      }
    };

    window.addEventListener(EVENT_NAME, handleSync);
    return () => window.removeEventListener(EVENT_NAME, handleSync);
  }, []);

  // Track system preference updates automatically (only if user hasn't explicitly set a preference)
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    
    const handleChange = (e: MediaQueryListEvent) => {
      const saved = localStorage.getItem(KEY);
      if (!saved) {
        setTheme(e.matches ? "dark" : "light");
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      localStorage.setItem(KEY, nextTheme);
      window.dispatchEvent(new Event(EVENT_NAME));
    } catch {
      /* ignore */
    }
  };

  return { theme, toggleTheme };
}

