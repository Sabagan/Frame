import { useAuth } from "./auth/AuthContext";
import BrowsePage from "./pages/BrowsePage";

export default function App() {
  const {
    themePreference: theme,
    setThemePreference: setTheme,
  } = useAuth();

  return (
    <BrowsePage
      theme={theme}
      setTheme={setTheme}
    />
  );
}