import { LitElement } from "lit"

export class LightDomElement extends LitElement {
  constructor() {
    super()

    this.createRenderRoot = () => this
  }
}
