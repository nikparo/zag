import { DOM_MODE } from "./constants"

// Helper for ensuring that things render correctly and that bindings are not setup at the wrong stage
export function getShadowRoot(el: HTMLElement): ShadowRoot | Document {
  const shadowRoot = el?.shadowRoot

  if (DOM_MODE === "light-dom") {
    return shadowRoot || el.ownerDocument
  }

  if (!shadowRoot) {
    throw new Error("Expected shadow root to be found")
  }

  return shadowRoot
}
