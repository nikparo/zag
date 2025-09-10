import { mergeProps as coreMergeProps } from "@zag-js/core"
import { callAll } from "@zag-js/utils"

// export const mergeProps = createMergeProps({ eventPrefix: "@" })

interface Props {
  [key: string]: any
}

type TupleTypes<T extends any[]> = T[number]

type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void ? I : never

export function mergeProps<T extends Props>(...args: T[]): UnionToIntersection<TupleTypes<T[]>> {
  const result = coreMergeProps(...args) as Props

  for (const props of args) {
    for (const key in result) {
      if (key.startsWith("@") && typeof result[key] === "function" && typeof props[key] === "function") {
        result[key] = callAll(props[key], result[key])
      }
    }
  }

  return result as any
}
