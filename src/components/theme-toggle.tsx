"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    document.cookie = `theme=${next};path=/;max-age=31536000;samesite=lax`;
  }

  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Changer de thème">
      <Sun className="theme-sun size-4" />
      <Moon className="theme-moon size-4" />
    </Button>
  );
}
