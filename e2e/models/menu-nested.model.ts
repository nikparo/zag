import { expect, type Locator, type Page } from "@playwright/test"
import { Model } from "./model"
import { a11y, DOM_MODE, testid } from "../_utils"

export class MenuNestedModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  goto(url = "/menu-nested") {
    return this.page.goto(url)
  }

  checkAccessibility() {
    return a11y(this.page, `menu-element[data-testid="root-menu"]`)
  }

  // Helper to get a specific menu element host by data-testid
  private getMenuHost(menuTestId: string) {
    if (DOM_MODE === "shadow-dom") {
      return this.page.locator(`menu-element[data-testid="${menuTestId}"]`)
    }
    return this.page
  }

  get menu1() {
    const host = this.getMenuHost("root-menu")
    return {
      host,
      trigger: this.page.locator(testid("trigger")), // Trigger is always in light DOM
      menu: host.locator(testid("menu")),
      subTrigger: host.locator(testid("more-tools")),
    }
  }

  get menu2() {
    const host = this.getMenuHost("sub-menu")
    return {
      host,
      trigger: this.getMenuHost("root-menu").locator(testid("more-tools")),
      menu: host.locator(testid("more-tools-submenu")),
      subTrigger: host.locator(testid("open-nested")),
    }
  }

  get menu3() {
    const host = this.getMenuHost("sub2-menu")
    return {
      host,
      trigger: this.getMenuHost("sub-menu").locator(testid("open-nested")),
      menu: host.locator(testid("open-nested-submenu")),
    }
  }

  async expectToBeHighlighted(locator: Locator) {
    await expect(locator).toHaveAttribute("data-highlighted", "")
  }

  async navigateToSubmenuTrigger() {
    await this.menu1.trigger.click()
    await expect(this.menu1.menu).toBeFocused()
    await this.page.keyboard.press("ArrowDown")
    await this.page.keyboard.press("ArrowDown")
    await this.page.keyboard.press("ArrowDown")
    await this.page.keyboard.press("ArrowDown")
    await this.expectToBeHighlighted(this.menu2.trigger)
    // await this.page.keyboard.type("m")
    // await this.expectItemToBeFocused("more-tools")
  }

  async expectSubmenuToBeFocused() {
    await expect(this.menu2.menu).toBeVisible()
    await expect(this.menu2.menu).toBeFocused()
    await this.expectToBeHighlighted(this.menu2.trigger)
  }

  async expectAllMenusToBeClosed() {
    // close all
    await expect(this.menu1.menu).toBeHidden()
    await expect(this.menu2.menu).toBeHidden()
    await expect(this.menu3.menu).toBeHidden()

    // focus trigger
    await expect(this.menu1.trigger).toBeFocused()
  }
}
