import { LitElement } from "lit"
import { DOM_MODE } from "./constants"

/**
 * Base class for page components that automatically switches between Shadow DOM and Light DOM
 * based on the testing context.
 *
 * Environment Variables:
 * - DOM_MODE=shadow-dom: Force Shadow DOM regardless of framework
 * - DOM_MODE=light-dom: Force Light DOM regardless of framework
 * - FRAMEWORK=lit: Default to Shadow DOM (can be overridden by DOM_MODE)
 * - Default: Light DOM for CSS compatibility
 */
export class PageElement extends LitElement {
  constructor() {
    super()

    const params = new URLSearchParams(globalThis.location.search)
    const domMode = params.get("dom-mode")

    // Use Light DOM by default for CSS compatibility, unless explicitly testing Shadow DOM
    if (DOM_MODE === "light-dom" || domMode === "light-dom") {
      this.createRenderRoot = () => this
    }
    // When DOM_MODE === 'shadow-dom', use default Lit behavior (Shadow DOM)
  }
}
