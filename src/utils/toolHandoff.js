export const MAX_TOOL_HANDOFF_BYTES = 32 * 1024 * 1024

const TEXT_INPUT_TYPES = new Set(['text', 'search', 'url', 'email', 'tel'])

function byteLength(value) {
  return new TextEncoder().encode(value).byteLength
}

export function captureHandoffText(element, maxBytes = MAX_TOOL_HANDOFF_BYTES) {
  if (!element || typeof element.value !== 'string') {
    return { ok: false, reason: 'missing-source' }
  }

  const value = element.value
  const start = Number.isInteger(element.selectionStart) ? element.selectionStart : 0
  const end = Number.isInteger(element.selectionEnd) ? element.selectionEnd : start
  const hasSelection = end > start
  const text = hasSelection ? value.slice(start, end) : value

  if (!text.length) return { ok: false, reason: 'empty' }
  if (byteLength(text) > maxBytes) return { ok: false, reason: 'too-large' }

  return { ok: true, text, source: hasSelection ? 'selection' : 'field' }
}

function isTextInput(element) {
  const type = String(element.type || 'text').toLowerCase()
  return TEXT_INPUT_TYPES.has(type)
}

function setNativeValue(element, value) {
  let prototype = Object.getPrototypeOf(element)
  while (prototype) {
    const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value')
    if (descriptor?.set) {
      descriptor.set.call(element, value)
      return
    }
    prototype = Object.getPrototypeOf(prototype)
  }
  element.value = value
}

export function applyHandoffText(root, text) {
  if (!root || typeof root.querySelectorAll !== 'function') {
    return { ok: false, reason: 'missing-target' }
  }
  if (typeof text !== 'string' || !text.length) {
    return { ok: false, reason: 'empty' }
  }
  if (byteLength(text) > MAX_TOOL_HANDOFF_BYTES) {
    return { ok: false, reason: 'too-large' }
  }

  const controls = Array.from(root.querySelectorAll('[data-handoff-input], textarea, input'))
  const target = controls.find(element => {
    if (element.disabled || element.readOnly) return false
    const tag = String(element.tagName || '').toLowerCase()
    return tag === 'textarea' || (tag === 'input' && isTextInput(element))
  })

  if (!target) return { ok: false, reason: 'no-text-input' }

  setNativeValue(target, text)
  const EventConstructor = target.ownerDocument?.defaultView?.Event || globalThis.Event
  target.dispatchEvent(new EventConstructor('input', { bubbles: true }))
  target.focus?.()
  return { ok: true, target }
}
