import { html, LitElement, unsafeCSS } from "lit"
import { customElement, property } from "lit/decorators.js"
import { spread } from "@open-wc/lit-helpers"
import * as toggle from "@zag-js/toggle"
import styleComponent from "@zag-js/shared/src/css/toggle.css?inline"
import styleLayout from "@zag-js/shared/src/css/layout.css?inline"
import stylePage from "./page.css?inline"
import { MachineController, normalizeProps } from "@zag-js/lit"
import { Bold, createElement } from "lucide"
import { PageElement } from "../lib/page-element"

@customElement("toggle-element")
export class ToggleElement extends PageElement {
  static styles = unsafeCSS(styleComponent + styleLayout + stylePage)

  @property({ attribute: false })
  service!: toggle.Service

  render() {
    const api = toggle.connect(this.service, normalizeProps)

    return html`<button ${spread(api.getRootProps())}>
      <span ${spread(api.getIndicatorProps())}> ${createElement(Bold)} </span>
    </button>`
  }
}

@customElement("toggle-page")
export class TogglePage extends LitElement {
  protected createRenderRoot = () => this

  private machine = new MachineController(this, toggle.machine)

  render() {
    return html`
      <main class="toggle">
        <toggle-element .service=${this.machine.service}></toggle-element>
      </main>

      <zag-toolbar>
        <state-visualizer .state=${this.machine.service}></state-visualizer>
      </zag-toolbar>
    `
  }
}
