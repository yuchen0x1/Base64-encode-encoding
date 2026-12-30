<template>
  <div class="tool-transfer" role="group" aria-label="继续处理结果">
    <label class="sr-only" :for="selectId">发送到工具</label>
    <select :id="selectId" v-model="targetToolId" class="input-control tool-transfer-select" aria-label="选择接收工具">
      <option value="">继续处理到…</option>
      <option v-for="tool in availableTargets" :key="tool.id" :value="tool.id">
        {{ tool.name }}
      </option>
    </select>
    <button
      class="btn btn-secondary btn-sm"
      type="button"
      :disabled="!targetToolId || !value"
      @click="sendResult"
    >
      发送结果
    </button>
  </div>
</template>

<script setup>
import { computed, ref, useId } from 'vue'

const props = defineProps({
  sourceToolId: { type: String, required: true },
  value: { type: String, default: '' }
})

const selectId = `tool-transfer-${useId()}`
const targetToolId = ref('')
const targets = [
  { id: 'base64', name: 'Base64 编解码' },
  { id: 'url-codec', name: 'URL 编解码' },
  { id: 'json-format', name: 'JSON 格式化' },
  { id: 'text-toolbox', name: '文本处理' },
  { id: 'sql-formatter', name: 'SQL 格式化' }
]
const availableTargets = computed(() => targets.filter(tool => tool.id !== props.sourceToolId))

function sendResult() {
  const text = String(props.value ?? '')
  if (!targetToolId.value || !text) return
  window.dispatchEvent(new CustomEvent('geek-toolbox:handoff', {
    detail: { targetToolId: targetToolId.value, text }
  }))
}
</script>

<style scoped>
.tool-transfer {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
}
.tool-transfer-select {
  width: auto;
  min-width: 118px;
  min-height: 30px;
  padding: 0.25rem 1.8rem 0.25rem 0.55rem;
  font-size: 0.75rem;
}
@media (max-width: 600px) {
  .tool-transfer {
    width: 100%;
  }
  .tool-transfer-select {
    flex: 1;
  }
}
</style>
