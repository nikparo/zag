import { getActiveElement, getDocument, getShadowHostRoot, isActiveElement } from "@zag-js/dom-query"
import type { Scope } from "./types"

export function createScope(props: Pick<Scope, "id" | "ids" | "getRootNode" | "getById">) {
  const getRootNode = () => (props.getRootNode?.() ?? document) as Document | ShadowRoot
  const getDoc = () => getDocument(getRootNode())
  const getWin = () => getDoc().defaultView ?? window
  const getActiveElementFn = () => getActiveElement(getRootNode())
  const getById = <T extends Element = HTMLElement>(id: string): T | null => {
    if (props.getById) {
      return props.getById(id)
    }
    const root = getRootNode()
    const el = root.getElementById(id) ?? getShadowHostRoot(root)?.getElementById(id)
    return (el || null) as T | null
  }
  return {
    ...props,
    getRootNode,
    getDoc,
    getWin,
    getActiveElement: getActiveElementFn,
    isActiveElement,
    getById,
  }
}
