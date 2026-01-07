//using zustand----to set global value for themes

// import {create } from "zustand";

// export const useThemeStore = create((set)=>({ //create with Objects 
//     theme:"coffee",
//     setTheme: (theme)=>set({theme}),
// }))

//Note: here we have set default theme of coffee----so even after chaning theme ----from nav bar and once refeshed----will return default 
//to prevent this we access the localStorage 

// Import the `create` function from Zustand
// This is used to create a global state store
import { create } from "zustand";

// Create and export a custom hook for managing theme state
export const useThemeStore = create((set) => ({
  // Current theme value
  // 1. Try to read the saved theme from localStorage
  // 2. If nothing is saved, fall back to the default theme "coffee"
  theme: localStorage.getItem("streamify-theme") || "coffee",  //streamify-theme-is just a string key that you chose to name your stored value.

  // Function to update the theme
  setTheme: (theme) => {
    // Save the selected theme to localStorage
    // This keeps the theme persistent across page reloads
    localStorage.setItem("streamify-theme", theme);

    // Update the Zustand store state
    // Any component using `useThemeStore` will re-render
    set({ theme });
  },
}));

//localStorage is a built-in Web API provided by the browser that lets you store data on the user’s device as simple key–value pairs.
