import { useTheme } from "./hooks/useTheme";
import BrowsePage from "./pages/BrowsePage";

// App shell: owns the theme and renders the currently active experience.
// The browse experience lives in pages/BrowsePage.jsx.

export default function App() {
  const { theme, setTheme, isDark } = useTheme();

  return (
    <BrowsePage theme={theme} setTheme={setTheme} isDark={isDark} />
  );
}
