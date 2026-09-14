import { useEffect, useRef, type RefObject } from "react"

type ModalOptions = {
  open: boolean
  dialogRef: RefObject<HTMLElement | null>
  initialFocusRef: RefObject<HTMLElement | null>
  onClose: () => void
  returnFocus?: HTMLElement | null
}

type ModalEntry = {
  token: symbol
  layer: HTMLElement
  originalAriaHidden: string | null
  originalInert: boolean
  originalZIndex: string
}

const modalStack: ModalEntry[] = []
let savedBodyOverflow = ""
let savedRootAriaHidden: string | null = null
let rootWasInert = false

function restoreLayer(entry: ModalEntry) {
  if (entry.originalInert) entry.layer.setAttribute("inert", "")
  else entry.layer.removeAttribute("inert")
  if (entry.originalAriaHidden === null) entry.layer.removeAttribute("aria-hidden")
  else entry.layer.setAttribute("aria-hidden", entry.originalAriaHidden)
  entry.layer.style.zIndex = entry.originalZIndex
}

function synchronizeLayers() {
  modalStack.forEach((entry, index) => {
    const isTop = index === modalStack.length - 1
    entry.layer.style.zIndex = String(1000 + index)
    if (isTop) {
      if (entry.originalInert) entry.layer.setAttribute("inert", "")
      else entry.layer.removeAttribute("inert")
      if (entry.originalAriaHidden === null) entry.layer.removeAttribute("aria-hidden")
      else entry.layer.setAttribute("aria-hidden", entry.originalAriaHidden)
    } else {
      entry.layer.setAttribute("inert", "")
      entry.layer.setAttribute("aria-hidden", "true")
    }
  })
}

export function useModalDialog({ open, dialogRef, initialFocusRef, onClose, returnFocus }: ModalOptions) {
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const token = Symbol("modal")
    const appRoot = document.getElementById("root")
    const focusReturn = returnFocus ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    const layer = dialogRef.current?.closest<HTMLElement>("[data-modal-layer]")
    if (!layer) throw new Error("modal dialog must be rendered inside a data-modal-layer element")

    if (modalStack.length === 0) {
      savedBodyOverflow = document.body.style.overflow
      savedRootAriaHidden = appRoot?.getAttribute("aria-hidden") ?? null
      rootWasInert = appRoot?.hasAttribute("inert") ?? false
      document.body.style.overflow = "hidden"
      appRoot?.setAttribute("inert", "")
      appRoot?.setAttribute("aria-hidden", "true")
    }
    const entry: ModalEntry = {
      token,
      layer,
      originalAriaHidden: layer.getAttribute("aria-hidden"),
      originalInert: layer.hasAttribute("inert"),
      originalZIndex: layer.style.zIndex,
    }
    modalStack.push(entry)
    synchronizeLayers()
    initialFocusRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (modalStack[modalStack.length - 1]?.token !== token) return
      if (event.key === "Escape") {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== "Tab" || !dialogRef.current) return
      const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      if (focusable.length === 0) {
        event.preventDefault()
        dialogRef.current.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKeyDown)

    return () => {
      document.removeEventListener("keydown", onKeyDown)
      const wasTop = modalStack[modalStack.length - 1]?.token === token
      const stackIndex = modalStack.findIndex((candidate) => candidate.token === token)
      if (stackIndex >= 0) modalStack.splice(stackIndex, 1)
      restoreLayer(entry)
      synchronizeLayers()
      if (modalStack.length === 0) {
        document.body.style.overflow = savedBodyOverflow
        if (rootWasInert) appRoot?.setAttribute("inert", "")
        else appRoot?.removeAttribute("inert")
        if (savedRootAriaHidden === null) appRoot?.removeAttribute("aria-hidden")
        else appRoot?.setAttribute("aria-hidden", savedRootAriaHidden)
      }
      if (wasTop && focusReturn?.isConnected) window.requestAnimationFrame(() => focusReturn.focus())
    }
  }, [dialogRef, initialFocusRef, open, returnFocus])
}
