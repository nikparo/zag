import { html, LitElement, unsafeCSS } from "lit"
import { customElement, property, query } from "lit/decorators.js"
import { spread } from "@open-wc/lit-helpers"
import * as popover from "@zag-js/popover"
import { popoverControls } from "@zag-js/shared"
import styleComponent from "@zag-js/shared/src/css/popover.css?inline"
import styleLayout from "@zag-js/shared/src/css/layout.css?inline"
import stylePage from "./page.css?inline"
import { MachineController, normalizeProps } from "@zag-js/lit"
import { nanoid } from "nanoid"
import { ControlsController } from "../lib/controls-controller"
import { LightDomElement } from "../lib/light-dom-element"
import { getShadowRoot } from "../lib/get-shadow-root"

// FIXME: Switch from api.open to Next Presence equivalent - for a11y etc.

// Shadow-dom TODO:
// - button-before should be outside, and trigger should be a slot

@customElement("popover-element")
export class PopoverElement extends LightDomElement {
  static styles = unsafeCSS(styleComponent + styleLayout + stylePage)

  @property({ attribute: false })
  service!: popover.Service

  render() {
    const api = popover.connect(this.service, normalizeProps)

    return html`
      <div data-part="root">
        <button data-testid="button-before">Button :before</button>

        <button data-testid="popover-trigger" ${spread(api.getTriggerProps())}>
          Click me
          <div ${spread(api.getIndicatorProps())}>></div>
        </button>

        <div ${spread(api.getAnchorProps())}>anchor</div>

        ${api.open
          ? html`
              <div ${spread(api.getPositionerProps())}>
                <div data-testid="popover-content" class="popover-content" ${spread(api.getContentProps())}>
                  <div ${spread(api.getArrowProps())}>
                    <div ${spread(api.getArrowTipProps())}></div>
                  </div>
                  <div data-testid="popover-title" ${spread(api.getTitleProps())}>Popover Title</div>
                  <div data-part="body" data-testid="popover-body">
                    <a>Non-focusable Link</a>
                    <a href="#" data-testid="focusable-link">Focusable Link</a>
                    <input data-testid="input" placeholder="input" />
                    <button data-testid="popover-close-button" ${spread(api.getCloseTriggerProps())}>X</button>
                  </div>
                </div>
              </div>
            `
          : ""}
        <span data-testid="plain-text">I am just text</span>
        <button data-testid="button-after">Button :after</button>
      </div>
    `
  }
}

@customElement("popover-page")
export class PopoverPage extends LitElement {
  protected createRenderRoot = () => this
  private machineId = nanoid(5)
  private controls = new ControlsController(this, popoverControls)

  @query("popover-element")
  declare private popoverElement: PopoverElement

  private machine = new MachineController(this, popover.machine, () => ({
    id: this.machineId,
    getRootNode: () => getShadowRoot(this.popoverElement),
    ...this.controls.context,
  }))

  render() {
    return html`
      <main class="popover">
        <popover-element .service=${this.machine.service}></popover-element>
      </main>

      <zag-toolbar .controls=${this.controls}>
        <state-visualizer .state=${this.machine.service}></state-visualizer>
      </zag-toolbar>
    `
  }
}
