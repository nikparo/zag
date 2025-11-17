import { html, LitElement, unsafeCSS } from "lit"
import { customElement } from "lit/decorators.js"
import { spread } from "@open-wc/lit-helpers"
import * as menu from "@zag-js/menu"
import styleComponent from "@zag-js/shared/src/css/menu.css?inline"
import styleLayout from "@zag-js/shared/src/css/layout.css?inline"
import stylePage from "./page.css?inline"
import { MachineController, normalizeProps } from "@zag-js/lit"
import { nanoid } from "nanoid"

/**
 * Test component: Multiple independent menus in ONE shadow root
 *
 * This tests the edge case where:
 * 1. User opens menu1 (price filter)
 * 2. User clicks menu2 trigger (category filter)
 * 3. Should menu1 close? YES (they're independent)
 *
 * The concern: If event.target is retargeted to the shadow host,
 * our fix might make contains() return true for both menus.
 */
@customElement("multi-menu-test")
export class MultiMenuTest extends LitElement {
  static styles = unsafeCSS(styleComponent + styleLayout + stylePage)

  private menu1 = new MachineController(this, menu.machine, () => ({
    id: "price-menu-" + nanoid(5),
    getRootNode: () => this.shadowRoot || this.ownerDocument,
  }))

  private menu2 = new MachineController(this, menu.machine, () => ({
    id: "category-menu-" + nanoid(5),
    getRootNode: () => this.shadowRoot || this.ownerDocument,
  }))

  private menu3 = new MachineController(this, menu.machine, () => ({
    id: "location-menu-" + nanoid(5),
    getRootNode: () => this.shadowRoot || this.ownerDocument,
  }))

  render() {
    const api1 = menu.connect(this.menu1.service, normalizeProps)
    const api2 = menu.connect(this.menu2.service, normalizeProps)
    const api3 = menu.connect(this.menu3.service, normalizeProps)

    return html`
      <style>
        :host {
          display: block;
          padding: 2rem;
        }
        .menu-container {
          display: flex;
          gap: 2rem;
          flex-wrap: wrap;
        }
        .menu-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        h3 {
          margin: 0;
          font-size: 0.875rem;
          color: #666;
        }
      </style>

      <h2>Multi-Menu Edge Case Test</h2>
      <p>Three independent menus in ONE shadow root. Opening one should close the others.</p>

      <div class="menu-container">
        <div class="menu-group">
          <h3>Price Filter</h3>
          <button data-testid="trigger-1" ${spread(api1.getTriggerProps())}>Price: Any</button>
          <div ${spread(api1.getPositionerProps())}>
            <ul data-testid="menu-1" ${spread(api1.getContentProps())}>
              <li ${spread(api1.getItemProps({ value: "under-50" }))}>Under $50</li>
              <li ${spread(api1.getItemProps({ value: "50-100" }))}>$50 - $100</li>
              <li ${spread(api1.getItemProps({ value: "over-100" }))}>Over $100</li>
            </ul>
          </div>
        </div>

        <div class="menu-group">
          <h3>Category Filter</h3>
          <button data-testid="trigger-2" ${spread(api2.getTriggerProps())}>Category: All</button>
          <div ${spread(api2.getPositionerProps())}>
            <ul data-testid="menu-2" ${spread(api2.getContentProps())}>
              <li ${spread(api2.getItemProps({ value: "electronics" }))}>Electronics</li>
              <li ${spread(api2.getItemProps({ value: "books" }))}>Books</li>
              <li ${spread(api2.getItemProps({ value: "clothing" }))}>Clothing</li>
            </ul>
          </div>
        </div>

        <div class="menu-group">
          <h3>Location Filter</h3>
          <button data-testid="trigger-3" ${spread(api3.getTriggerProps())}>Location: All</button>
          <div ${spread(api3.getPositionerProps())}>
            <ul data-testid="menu-3" ${spread(api3.getContentProps())}>
              <li ${spread(api3.getItemProps({ value: "ny" }))}>New York</li>
              <li ${spread(api3.getItemProps({ value: "sf" }))}>San Francisco</li>
              <li ${spread(api3.getItemProps({ value: "la" }))}>Los Angeles</li>
            </ul>
          </div>
        </div>
      </div>

      <zag-toolbar .controls=${null}>
        <state-visualizer .state=${this.menu1.service} label="Price Menu"></state-visualizer>
        <state-visualizer .state=${this.menu2.service} label="Category Menu"></state-visualizer>
        <state-visualizer .state=${this.menu3.service} label="Location Menu"></state-visualizer>
      </zag-toolbar>
    `
  }
}

@customElement("menu-multi-test-page")
export class MenuMultiTestPage extends LitElement {
  protected createRenderRoot = () => this

  render() {
    return html`
      <main>
        <multi-menu-test></multi-menu-test>
      </main>
    `
  }
}
