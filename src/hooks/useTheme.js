import { useEffect, useState } from "react";

const DEFAULT_THEME = "auto";

function getPreferred(userId) {
  if (!userId) return DEFAULT_THEME;

  const saved = localStorage.getItem(`frame-theme-${userId}`);

  return ["dark", "light", "auto"].includes(saved)
    ? saved
    : DEFAULT_THEME;
}

function getSystemPrefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function useTheme(userId) {
  const [theme, setTheme] = useState(() => getPreferred(userId));

  const [systemPrefersDark, setSystemPrefersDark] = useState(
    getSystemPrefersDark
  );

  // Load the correct preference when the account changes
  useEffect(() => {
    setTheme(getPreferred(userId));
  }, [userId]);

  // Save preference for the currently logged-in account
  useEffect(() => {
    if (userId) {
      localStorage.setItem(`frame-theme-${userId}`, theme);
    }
  }, [theme, userId]);

  // Watch operating system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const handleChange = (event) => {
      setSystemPrefersDark(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const isDark =
    theme === "dark" ||
    (theme === "auto" && systemPrefersDark);

  return { theme, setTheme, isDark };
}