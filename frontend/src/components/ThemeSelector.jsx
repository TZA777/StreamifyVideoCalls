// Import the palette icon from lucide-react
import { PaletteIcon } from "lucide-react";

// Import the global theme store (likely Zustand or similar)
import { useThemeStore } from "../store/useThemeStore";

// Import the list of available themes
import { THEMES } from "../constants/constants";

const ThemeSelector = () => {
  // Get the current theme and the function to update it
  const { theme, setTheme } = useThemeStore();

  return (
    // DaisyUI dropdown container aligned to the right
    <div className="dropdown dropdown-end">
      
      {/* DROPDOWN BUTTON (trigger) */}
      <button tabIndex={0} className="btn btn-ghost btn-circle">
        {/* Palette icon inside the button */}
        <PaletteIcon className="size-5" />
      </button>

      {/* DROPDOWN CONTENT */}
      <div
        tabIndex={0}
        className="
          dropdown-content mt-2 p-1 shadow-2xl
          bg-base-200 backdrop-blur-lg rounded-2xl
          w-56 border border-base-content/10
          max-h-80 overflow-y-auto
        "
      >
        {/* Wrapper for spacing between theme buttons */}
        <div className="space-y-1">
          
          {/* Loop through all available themes */}
          {THEMES.map((themeOption) => (
            <button
              key={themeOption.name}
              // Apply different styles if this theme is active
              className={`
                w-full px-4 py-3 rounded-xl
                flex items-center gap-3
                transition-colors
                ${
                  theme === themeOption.name
                    ? "bg-primary/10 text-primary" // Active theme
                    : "hover:bg-base-content/5"   // Hover effect
                }
              `}
              // Update the global theme when clicked
              onClick={() => setTheme(themeOption.name)}
            >
              {/* Icon for each theme option */}
              <PaletteIcon className="size-4" />

              {/* Theme name label */}
              <span className="text-sm font-medium">
                {themeOption.label}
              </span>

              {/* THEME COLOR PREVIEW */}
              <div className="ml-auto flex gap-1">
                {themeOption.colors.map((color, i) => (
                  <span
                    key={i}
                    className="size-2 rounded-full"
                    // Inline style to show theme colors
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ThemeSelector;
