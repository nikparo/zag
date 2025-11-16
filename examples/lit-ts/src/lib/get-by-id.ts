// const

// import { getDocument } from "@zag-js/dom-query"

// function getRootNode(el: Node) {
//   const root = el.getRootNode()
//   // return  root instanceof ShadowRoot ? root : getDocument(root);
//   // getDocument
//   return root instanceof Document || root instanceof ShadowRoot ? root : undefined
// }

export function getRelatedRoots(el: Element) {
  if (el.shadowRoot) {
    return [el.shadowRoot, el.ownerDocument]
  }
  return [el.ownerDocument]
}

export function getByIdInRelatedRoot(el: HTMLElement, id: string) {
  // const root = el.getRootNode();
  // const rootEl = (root instanceof Document || root instanceof ShadowRoot) ? root.getElementById(id) : undefined;

  // return rootEl ?? el.shadowRoot?.getElementById(id)
  // if (root instanceof Document || root instanceof ShadowRoot) {
  //     root.getElementById(id)
  // }
  // return getRelatedRoots(el).find((root) => root.getElementById(id))

  const roots = getRelatedRoots(el)

  for (const root of roots) {
    const el = root.getElementById(id)
    if (el) return el
  }

  // return getRootNode(el)?.getElementById(id) ?? el.shadowRoot?.getElementById(id)
}

export function getById<T extends HTMLElement>(roots: (ShadowRoot | Document)[], id: string): T | null {
  for (const root of roots) {
    const el = root.getElementById(id)
    if (el) return el as T
  }
  return null
}

export function createGetById(getRoots: () => (ShadowRoot | Document | null)[]) {
  return function getById<T extends HTMLElement>(id: string) {
    for (const root of getRoots()) {
      const el = root?.getElementById(id)
      if (el) return el as T
    }
    return null
  }
}
