// Helper for ensuring that things render correctly and that bindings are not setup at the wrong stage
export function getShadowRoot(el: HTMLElement): ShadowRoot {
  const shadowRoot = el?.shadowRoot

  if (!shadowRoot) {
    throw new Error("Expected shadow root to be found")
  }

  return shadowRoot
}
