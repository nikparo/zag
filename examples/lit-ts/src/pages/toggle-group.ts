import { html, LitElement, unsafeCSS } from "lit"
import { customElement, property, query } from "lit/decorators.js"
import { spread } from "@open-wc/lit-helpers"
import * as toggleGroup from "@zag-js/toggle-group"
import { toggleGroupControls, toggleGroupData } from "@zag-js/shared"
import styleComponent from "@zag-js/shared/src/css/toggle-group.css?inline"
import styleLayout from "@zag-js/shared/src/css/layout.css?inline"
import stylePage from "./page.css?inline"
import { MachineController, normalizeProps } from "@zag-js/lit"
import { nanoid } from "nanoid"
import { ControlsController } from "../lib/controls-controller"
import { PageElement } from "../lib/page-element"

@customElement("toggle-group-element")
export class ToggleGroupElement extends PageElement {
  static styles = unsafeCSS(styleComponent + styleLayout + stylePage)

  @property({ attribute: false })
  service!: toggleGroup.Service

  render() {
    const api = toggleGroup.connect(this.service, normalizeProps)

    return html`
      <div ${spread(api.getRootProps())}>
        ${toggleGroupData.map(
          (item) => html`<button ${spread(api.getItemProps({ value: item.value }))}>${item.label}</button>`,
        )}
      </div>
    `
  }
}

@customElement("toggle-group-page")
export class ToggleGroupPage extends LitElement {
  protected createRenderRoot = () => this
  private machineId = nanoid(5)
  private controls = new ControlsController(this, toggleGroupControls)

  @query("toggle-group-element")
  declare private toggleElement: ToggleGroupElement

  private machine = new MachineController(this, toggleGroup.machine, () => ({
    id: this.machineId,
    getRootNode: () => this.toggleElement?.shadowRoot || this.ownerDocument,
    ...this.controls.context,
  }))

  render() {
    return html`
      <main class="toggle-group">
        <button>Outside</button>
        <toggle-group-element .service=${this.machine.service}></toggle-group-element>
      </main>

      <zag-toolbar .controls=${this.controls}>
        <state-visualizer .state=${this.machine.service} .context=${["focusedId"]}></state-visualizer>
      </zag-toolbar>
    `
  }
}
