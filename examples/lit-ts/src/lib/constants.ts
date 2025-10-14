// Detect DOM mode - use Vite's import.meta.env for client-side access
// These are injected at build time by Vite
export const DOM_MODE = import.meta.env?.VITE_DOM_MODE === "light-dom" ? "light-dom" : "shadow-dom"
