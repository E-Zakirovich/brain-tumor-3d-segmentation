import { useEffect, useRef } from 'react'

export const clampSize = (size) => Math.max(160, Math.min(2200, size))
const clamp = (value, max) => Math.max(0, Math.min(max, value))

// an object on the stage: drag to move it, scroll or pinch to change its size
export default function Floating({ box, front, onChange, onFocus, onShiftScroll, resizeRef, children }) {
  const ref = useRef(null)
  const drag = useRef(null)
  const shiftScroll = useRef(onShiftScroll)
  shiftScroll.current = onShiftScroll
  const size = useRef(box.size)
  size.current = box.size

  useEffect(() => {
    const element = ref.current
    // the size glides towards its goal a little on every frame, instead of jumping
    let goal = null
    let current = 0
    let frame = 0
    function glide() {
      current += (goal - current) * 0.1
      const done = Math.abs(goal - current) < 0.5
      if (done) current = goal
      const next = current
      onChange((b) => ({ ...b, size: next }))
      if (done) goal = null
      else frame = requestAnimationFrame(glide)
    }
    function resize(factor) {
      if (goal === null) {
        current = goal = size.current
        frame = requestAnimationFrame(glide)
      }
      goal = clampSize(goal * factor)
    }
    if (resizeRef) resizeRef.current = resize

    function onWheel(event) {
      event.preventDefault()
      onFocus()
      if (event.shiftKey && shiftScroll.current) return shiftScroll.current(Math.sign(event.deltaY || event.deltaX))
      // a trackpad pinch arrives as ctrl + wheel with small values
      // slow on purpose, and a hard flick counts no more than a firm one
      const delta = Math.max(-40, Math.min(40, event.deltaY))
      resize(Math.exp(-delta * (event.ctrlKey ? 0.004 : 0.0008)))
    }

    // Safari reports a trackpad pinch as gesture events instead
    let lastScale = 1
    function onPinch(event) {
      event.preventDefault()
      if (event.type === 'gesturechange') resize((event.scale / lastScale) ** 0.5)
      lastScale = event.scale
    }

    element.addEventListener('wheel', onWheel, { passive: false })
    element.addEventListener('gesturestart', onPinch)
    element.addEventListener('gesturechange', onPinch)
    return () => {
      cancelAnimationFrame(frame)
      element.removeEventListener('wheel', onWheel)
      element.removeEventListener('gesturestart', onPinch)
      element.removeEventListener('gesturechange', onPinch)
    }
  }, [])

  function onPointerDownCapture(event) {
    // names are for clicking, and empty space around the brain does not grab
    if (event.target.closest('[data-label], [data-away="true"]')) return
    onFocus()
    // shift + drag and right drag are left for rotating the 3D brain
    if (event.shiftKey || event.button !== 0) return
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY }
  }

  function onPointerMove(event) {
    if (!drag.current) return
    const [dx, dy] = [event.clientX - drag.current.x, event.clientY - drag.current.y]
    drag.current = { x: event.clientX, y: event.clientY }
    // the middle of an object always stays on screen
    onChange((b) => ({ ...b, x: clamp(b.x + dx, window.innerWidth), y: clamp(b.y + dy, window.innerHeight) }))
  }

  return (
    <div
      ref={ref}
      className="floating"
      style={{ left: box.x - box.size / 2, top: box.y - box.size / 2, width: box.size, height: box.size, zIndex: front ? 2 : 1 }}
      onPointerDownCapture={onPointerDownCapture}
      onPointerMove={onPointerMove}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </div>
  )
}
