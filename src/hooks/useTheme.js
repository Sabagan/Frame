import { useEffect, useState } from "react";

// Theme state for the app. Persisted in localStorage under "frame-theme".
// Modes: "dark" | "light" | "auto" (auto follows the OS preference).
// Returns { theme, setTheme, isDark }.

const STORAGE_KEY = "frame-theme";

function getPreferred() {
  return localStorage.getItem(STORAGE_KEY) || "auto";
}

function getSystemPrefersDark() {
  return (
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

export function useTheme() {
  const [theme, setTheme] = useState(getPreferred);
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    getSystemPrefersDark
  );

  // Save theme preference
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  // Watch system theme changes when using auto
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (event) => {
      setSystemPrefersDark(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const isDark = theme === "dark" || (theme === "auto" && systemPrefersDark);

  return { theme, setTheme, isDark };
}
