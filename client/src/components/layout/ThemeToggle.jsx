import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return <button className="icon-btn" onClick={toggle} aria-label="Toggle theme">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>;
}
export {
  ThemeToggle
};
