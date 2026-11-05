import { useAuth } from "./auth/AuthContext";
import { useTheme } from "./hooks/useTheme";
import BrowsePage from "./pages/BrowsePage";

export default function App() {
  const { user } = useAuth();

  const { theme, setTheme, isDark } = useTheme(user?.id);

  return (
    <BrowsePage
      theme={theme}
      setTheme={setTheme}
      isDark={isDark}
    />
  );
}