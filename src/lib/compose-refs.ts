import * as React from 'react'

type PossibleRef<T> = React.Ref<T> | undefined

type CacheEntry = {
  fn?: (node: unknown) => (() => void) | void
  next: WeakMap<object, CacheEntry>
}

const cacheRoot = new WeakMap<object, CacheEntry>()

const noopRef = () => {}

function isWeakKey(value: unknown): value is object {
  return (typeof value === 'function' || typeof value === 'object') && value !== null
}

/**
 * Assigns a DOM/component value to a React ref and returns any cleanup callback.
 */
function setRef<T>(ref: PossibleRef<T>, value: T): (() => void) | void {
  if (typeof ref === 'function') {
    const cleanup = ref(value)
    if (typeof cleanup === 'function') {
      return cleanup
    }
    return undefined
  }
  if (ref !== null && ref !== undefined) {
    ;(ref as React.MutableRefObject<T>).current = value
  }
}

function createComposedCallback<T>(
  refs: Array<NonNullable<PossibleRef<T>>>
): React.RefCallback<T> {
  return (node: T | null) => {
    let hasCleanup = false
    const cleanups = refs.map((ref) => {
      const cleanup = setRef(ref, node as T)
      if (!hasCleanup && typeof cleanup === 'function') {
        hasCleanup = true
      }
      return cleanup
    })

    if (hasCleanup) {
      return () => {
        for (let i = 0; i < cleanups.length; i++) {
          const cleanup = cleanups[i]
          if (typeof cleanup === 'function') {
            cleanup()
          } else {
            setRef(refs[i], null as unknown as T)
          }
        }
      }
    }
  }
}

function getCachedComposedRef<T>(
  refs: Array<NonNullable<PossibleRef<T>>>
): React.RefCallback<T> {
  if (!refs.every(isWeakKey)) {
    return createComposedCallback(refs)
  }

  let cursor: CacheEntry | undefined
  let map = cacheRoot

  for (let i = 0; i < refs.length; i++) {
    const key = refs[i] as unknown as object
    let entry = map.get(key)
    if (!entry) {
      entry = { next: new WeakMap() }
      map.set(key, entry)
    }
    cursor = entry
    map = entry.next
  }

  if (cursor?.fn) {
    return cursor.fn as React.RefCallback<T>
  }

  const composed = createComposedCallback(refs)
  if (cursor) {
    cursor.fn = composed as (node: unknown) => (() => void) | void
  }
  return composed
}

/**
 * Composes multiple refs while preserving callback identity across renders for identical
 * ref tuples so React 19 does not detach/re-attach Slot/Trigger refs on every re-render.
 */
export function composeRefs<T>(...refs: PossibleRef<T>[]): React.RefCallback<T> {
  const activeRefs = refs.filter(
    (ref): ref is NonNullable<PossibleRef<T>> => ref !== null && ref !== undefined
  )

  if (activeRefs.length === 0) {
    return noopRef as React.RefCallback<T>
  }

  if (activeRefs.length === 1 && typeof activeRefs[0] === 'function') {
    return activeRefs[0] as React.RefCallback<T>
  }

  return getCachedComposedRef(activeRefs)
}

/**
 * Hook returning a stable composed ref callback compatible with React 19 when callers
 * pass recreated inline `(node) => setState(node)` arrow functions on re-renders.
 */
export function useComposedRefs<T>(...refs: PossibleRef<T>[]): React.RefCallback<T> {
  const latestRefsRef = React.useRef(refs)
  const prevRefsRef = React.useRef(refs)
  const nodeRef = React.useRef<T | null>(null)
  const cleanupsRef = React.useRef<Array<(() => void) | void>>([])

  latestRefsRef.current = refs

  React.useLayoutEffect(() => {
    const prev = prevRefsRef.current
    const curr = latestRefsRef.current
    const node = nodeRef.current
    prevRefsRef.current = curr

    if (node === null) return

    const len = Math.max(prev.length, curr.length)
    for (let i = 0; i < len; i++) {
      const oldRef = prev[i]
      const newRef = curr[i]
      if (oldRef === newRef) continue

      // Keep active function ref slots stable across inline arrow re-creations
      // to prevent React 19 safelyDetachRef(null) -> setState(null) loops (#185).
      if (typeof oldRef === 'function' && typeof newRef === 'function') {
        continue
      }

      if (typeof cleanupsRef.current[i] === 'function') {
        cleanupsRef.current[i]?.()
        cleanupsRef.current[i] = undefined
      } else if (oldRef && typeof oldRef === 'object') {
        ;(oldRef as React.MutableRefObject<T | null>).current = null
      } else if (typeof oldRef === 'function') {
        oldRef(null)
      }

      if (newRef) {
        cleanupsRef.current[i] = setRef(newRef, node)
      }
    }
  })

  return React.useCallback((node: T | null) => {
    nodeRef.current = node
    const currentRefs = latestRefsRef.current

    if (node === null) {
      for (let i = 0; i < currentRefs.length; i++) {
        const cleanup = cleanupsRef.current[i]
        cleanupsRef.current[i] = undefined
        if (typeof cleanup === 'function') {
          cleanup()
        } else {
          setRef(currentRefs[i], null as unknown as T)
        }
      }
      return
    }

    let hasCleanup = false
    const nextCleanups = currentRefs.map((ref) => {
      const cleanup = setRef(ref, node as T)
      if (!hasCleanup && typeof cleanup === 'function') {
        hasCleanup = true
      }
      return cleanup
    })
    cleanupsRef.current = nextCleanups

    if (hasCleanup) {
      return () => {
        nodeRef.current = null
        const refsAtCleanup = latestRefsRef.current
        for (let i = 0; i < nextCleanups.length; i++) {
          const cleanup = nextCleanups[i]
          if (typeof cleanup === 'function') {
            cleanup()
          } else {
            setRef(refsAtCleanup[i], null as unknown as T)
          }
        }
        cleanupsRef.current = []
      }
    }
  }, [])
}
