import { html, LitElement, unsafeCSS } from "lit"
import { customElement, property, query } from "lit/decorators.js"
import { spread } from "@open-wc/lit-helpers"
import * as menu from "@zag-js/menu"
import { menuData } from "@zag-js/shared"
import styleComponent from "@zag-js/shared/src/css/menu.css?inline"
import styleLayout from "@zag-js/shared/src/css/layout.css?inline"
import stylePage from "./page.css?inline"
import { MachineController, normalizeProps } from "@zag-js/lit"
import { nanoid } from "nanoid"
import { PageElement } from "../lib/page-element"
import { createGetById } from "../lib/get-by-id"

// Global state history tracker
interface StateSnapshot {
  timestamp: number
  state: string
  event: any
  previousEvent: any
  highlightedValue: string | null
}

const stateHistory: StateSnapshot[] = []
;(window as any).__menuStateHistory = stateHistory

@customElement("menu-element")
export class MenuElement extends PageElement {
  static styles = unsafeCSS(styleComponent + styleLayout + stylePage)

  @property({ attribute: false })
  service!: menu.Service

  // @property({ attribute: false })
  // triggerItemProps?: any

  @property({ type: Number })
  level: number = 0

  render() {
    const api = menu.connect(this.service, normalizeProps)
    // const levelData = menuData[this.level]
    const testIds = ["menu", "more-tools-submenu", "open-nested-submenu"]

    return html`
      <slot name="trigger"></slot>
      <div ${spread(api.getPositionerProps())}>
        <ul data-testid=${testIds[this.level]} ${spread(api.getContentProps())}>
          <slot></slot>
        </ul>
      </div>
    `
    // ${levelData.map((item) => {
    //   const props = item.trigger ? this.triggerItemProps : api.getItemProps({ value: item.value })
    //   return html`<li key=${item.value} data-testid=${item.value} ${spread(props)}>${item.label}</li>`
    // })}
  }
}

@customElement("menu-nested-page")
export class MenuNestedPage extends LitElement {
  protected createRenderRoot = () => this
  private rootId = nanoid(5)
  private subId = nanoid(5)
  private sub2Id = nanoid(5)

  @query('menu-element[data-testid="root-menu"]')
  declare private rootElement: MenuElement

  @query('menu-element[data-testid="sub-menu"]')
  declare private subElement: MenuElement

  @query('menu-element[data-testid="sub2-menu"]')
  declare private sub2Element: MenuElement

  // Helper to search across shadow boundaries
  private getByIdAcrossShadows = (id: string, ...roots: Array<ShadowRoot | Document | null | undefined>) => {
    console.log("getById", id)
    for (const root of roots) {
      if (!root) continue
      const element = root.getElementById(id)
      if (element) {
        console.log("found element", id, element)
        return element
      }
    }
    return null
  }

  private getIdRoots() {
    return [this.ownerDocument, this.rootElement?.shadowRoot, this.subElement?.shadowRoot, this.sub2Element?.shadowRoot]
  }

  // private createMachine(getRootElement: () => HTMLElement) {
  //   // const getRoot
  //   // const getRootNode = () => getRootElement()?.shadowRoot || this.ownerDocument
  //   // const getRootParent
  //   return new MachineController(this, menu.machine, () => ({
  //   id: nanoid(5),
  //   // getRootNode,
  //   getById: (id: string) => {
  //     // return getById(getRootElement, )
  //     // return getRootNode().getElementById(id) ?? getRootNode().getR
  //     const el = (this.rootElement?.shadowRoot || this.ownerDocument).getElementById(id)
  //     console.log("getById", id, el)
  //     return el
  //   },
  // })
  // }

  private rootMachine = new MachineController(this, menu.machine, () => ({
    id: this.rootId,
    getRootNode: () => this.rootElement?.shadowRoot || this.ownerDocument,
    // getById: (id: string) => {
    //   // const el = getByIdInRelatedRoot(this.rootElement, id)
    //   const el = getById(getRelatedRoots(this.rootElement), id)
    //   // const el = (this.rootElement?.shadowRoot || this.ownerDocument).getElementById(id)
    //   console.log("getById", id, el)
    //   return el
    // },
    // getById: createGetById(() => [this.rootElement?.shadowRoot, this.ownerDocument]),
    // getById: createGetById(() => this.getIdRoots()),
  }))

  private subMachine = new MachineController(this, menu.machine, () => ({
    id: this.subId,
    getRootNode: () => this.subElement?.shadowRoot || this.ownerDocument,
    // getRootNode: () => this.rootElement?.shadowRoot || this.ownerDocument,

    // As set up this should search the root menu too... but searches the document
    // getById: (id: string) => getByIdInRelatedRoot(this.subElement, id),
    // getById: createGetById(() => [this.ownerDocument, this.subElement?.shadowRoot, this.rootElement?.shadowRoot]),
    getById: createGetById(() => this.getIdRoots()),
  }))

  private sub2Machine = new MachineController(this, menu.machine, () => ({
    id: this.sub2Id,
    getRootNode: () => this.sub2Element?.shadowRoot || this.ownerDocument,
    // getById: (id: string) => getByIdInRelatedRoot(this.sub2Element, id),
    // getById: (id: string) => getByIdInRoots([this.sub2Element.shadowRoot, this.sub2Element.ownerDocument], id);
    // getById: createGetById(() => [this.ownerDocument, this.sub2Element?.shadowRoot, this.subElement?.shadowRoot]),
    getById: createGetById(() => this.getIdRoots()),
  }))

  protected firstUpdated() {
    const root = menu.connect(this.rootMachine.service, normalizeProps)
    const sub = menu.connect(this.subMachine.service, normalizeProps)
    const sub2 = menu.connect(this.sub2Machine.service, normalizeProps)

    // Set up parent-child relationships
    root.setChild(this.subMachine.service)
    sub.setParent(this.rootMachine.service)

    sub.setChild(this.sub2Machine.service)
    sub2.setParent(this.subMachine.service)

    // Track state history for debugging
    this.rootMachine.subscribe(() => {
      const snapshot: StateSnapshot = {
        timestamp: Date.now(),
        state: this.rootMachine.service.state.get(),
        event: this.rootMachine.service.event.current(),
        previousEvent: this.rootMachine.service.event.previous(),
        highlightedValue: this.rootMachine.service.context.get("highlightedValue"),
      }
      stateHistory.push(snapshot)

      // Keep last 50 entries
      if (stateHistory.length > 50) {
        stateHistory.shift()
      }

      console.log("📊 State Update:", {
        state: snapshot.state,
        event: snapshot.event?.type,
        previousEvent: snapshot.previousEvent?.type,
        highlightedValue: snapshot.highlightedValue,
      })
    })
  }

  render() {
    console.log("MenuNestedPage.render() called")
    const root = menu.connect(this.rootMachine.service, normalizeProps)
    const sub = menu.connect(this.subMachine.service, normalizeProps)
    const sub2 = menu.connect(this.sub2Machine.service, normalizeProps)

    const triggerItemProps = root.getTriggerItemProps(sub)
    const triggerItem2Props = sub.getTriggerItemProps(sub2)

    const rootMenuData = menuData[0]
    const subMenuData = menuData[1]
    const sub2MenuData = menuData[2]

    // const api = menu.connect(this.service, normalizeProps)
    // const levelData = menuData[this.level]

    // <menu-element data-testid="root-menu" .level=${0} .service=${this.rootMachine.service}>
    //   <button slot="trigger" data-testid="trigger" ${spread(root.getTriggerProps())}>Click me</button>
    //   ${rootMenuData.map((item) => {
    //     if (item.trigger) {
    //       return html`<menu-element data-testid="sub-menu" .level=${1} .service=${this.subMachine.service}>
    //         <li slot="trigger" key=${item.value} data-testid=${item.value} ${spread(triggerItemProps)}>
    //           ${item.label}
    //         </li>
    //         ${subMenuData.map((item) => {
    //           const props = item.trigger ? triggerItem2Props : sub.getItemProps({ value: item.value })
    //           return html`<li key=${item.value} data-testid=${item.value} ${spread(props)}>${item.label}</li>`
    //         })}
    //       </menu-element>`
    //     }
    //     const props = item.trigger ? triggerItemProps : root.getItemProps({ value: item.value })
    //     return html`<li key=${item.value} data-testid=${item.value} ${spread(props)}>${item.label}</li>`
    //   })}
    // </menu-element>

    return html`
      <main>
        <menu-element data-testid="root-menu" .level=${0} .service=${this.rootMachine.service}>
          <button slot="trigger" data-testid="trigger" ${spread(root.getTriggerProps())}>Click me</button>
          ${rootMenuData.map((item) => {
            const props = item.trigger ? triggerItemProps : root.getItemProps({ value: item.value })
            // if (props["data-highlighted"] !== undefined) {
            //   console.log("highlighted", item.value)
            // }
            // if (item.label === "Export") {
            //   console.log("item props", props)
            // }
            return html`<li key=${item.value} data-testid=${item.value} ${spread(props)}>${item.label}</li>`
          })}
        </menu-element>

        <menu-element data-testid="sub-menu" .level=${1} .service=${this.subMachine.service}>
          ${subMenuData.map((item) => {
            const props = item.trigger ? triggerItem2Props : sub.getItemProps({ value: item.value })
            return html`<li key=${item.value} data-testid=${item.value} ${spread(props)}>${item.label}</li>`
          })}
        </menu-element>

        <menu-element data-testid="sub2-menu" .level=${2} .service=${this.sub2Machine.service}>
          ${sub2MenuData.map((item) => {
            const props = sub2.getItemProps({ value: item.value })
            return html`<li key=${item.value} data-testid=${item.value} ${spread(props)}>${item.label}</li>`
          })}
        </menu-element>
      </main>

      <zag-toolbar .controls=${null}>
        <state-visualizer .state=${this.rootMachine.service} label="Root Machine"></state-visualizer>
        <state-visualizer .state=${this.subMachine.service} label="Sub Machine"></state-visualizer>
        <state-visualizer .state=${this.sub2Machine.service} label="Sub2 Machine"></state-visualizer>
      </zag-toolbar>
    `
  }
}
