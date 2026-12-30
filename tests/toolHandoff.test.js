import { describe, expect, it } from 'vitest'
import { applyHandoffText, captureHandoffText } from '../src/utils/toolHandoff.js'

class FakeTextArea {
  constructor(value = '') {
    this.tagName = 'TEXTAREA'
    this.type = ''
    this.value = value
    this.selectionStart = 0
    this.selectionEnd = 0
    this.disabled = false
    this.readOnly = false
    this.events = []
    this.focused = false
  }

  dispatchEvent(event) {
    this.events.push(event.type)
    return true
  }

  focus() {
    this.focused = true
  }
}

describe('cross-tool text handoff', () => {
  it('captures the selected text, or the full field when nothing is selected', () => {
    const source = new FakeTextArea('before-transfer-after')
    source.selectionStart = 7
    source.selectionEnd = 15
    expect(captureHandoffText(source)).toEqual({ ok: true, text: 'transfer', source: 'selection' })

    source.selectionStart = 0
    source.selectionEnd = 0
    expect(captureHandoffText(source)).toEqual({ ok: true, text: source.value, source: 'field' })
  })

  it('rejects empty content and data larger than the shared safety limit', () => {
    expect(captureHandoffText(new FakeTextArea(''))).toEqual({ ok: false, reason: 'empty' })
    expect(captureHandoffText(new FakeTextArea('oversize'), 3)).toEqual({ ok: false, reason: 'too-large' })
  })

  it('fills the first editable text control and dispatches Vue-compatible input', () => {
    const readOnly = new FakeTextArea('old result')
    readOnly.readOnly = true
    const target = new FakeTextArea()
    const root = { querySelectorAll: () => [readOnly, target] }

    const result = applyHandoffText(root, 'JSON from another tool')

    expect(result.ok).toBe(true)
    expect(target.value).toBe('JSON from another tool')
    expect(target.events).toEqual(['input'])
    expect(target.focused).toBe(true)
    expect(readOnly.value).toBe('old result')
  })

  it('skips non-text inputs and reports unsupported targets', () => {
    const password = { tagName: 'INPUT', type: 'password', value: '', disabled: false, readOnly: false }
    expect(applyHandoffText({ querySelectorAll: () => [password] }, 'text'))
      .toEqual({ ok: false, reason: 'no-text-input' })
  })
})
