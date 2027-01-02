<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { axiosCode, fetchCode, hasBody, problem, type Method } from './axios-code'

const methods: [Method, string][] = [
  ['GET', 'GET, veri iste'],
  ['POST', 'POST, yeni veri gönder'],
  ['PUT', 'PUT, tamamını değiştir'],
  ['PATCH', 'PATCH, bir kısmını değiştir'],
  ['DELETE', 'DELETE, sil'],
]
const form = reactive({ method: 'GET' as Method, url: 'https://api.example.com/urunler', body: '{ "ad": "Top", "fiyat": 250 }', token: false, seconds: 10 })
const copied = ref('')
const clean = computed(() => ({ ...form, url: form.url.trim() }))
const error = computed(() => problem(clean.value))
const codes = computed(() => (error.value ? [] : [{ name: 'axios', code: axiosCode(clean.value) }, { name: 'fetch', code: fetchCode(clean.value) }]))

async function copy(name: string, code: string) {
  try {
    await navigator.clipboard.writeText(code)
    copied.value = name
  } catch {
    copied.value = ''
  }
  setTimeout(() => (copied.value = ''), 2000)
}
</script>

<template>
  <div class="axk">
    <div class="axk-fields">
      <label class="wide">Adres<input v-model="form.url" type="url" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
      <label
        >Ne yapacaksın?<select v-model="form.method">
          <option v-for="[id, text] in methods" :key="id" :value="id">{{ text }}</option>
        </select></label
      >
      <label
        >En çok bekle<select v-model.number="form.seconds">
          <option v-for="s in [5, 10, 30, 60]" :key="s" :value="s">{{ s }} saniye</option>
        </select></label
      >
      <label v-if="hasBody(form.method)" class="wide">Gönderilecek veri (JSON)<textarea v-model="form.body" rows="3" spellcheck="false" autocapitalize="off" /></label>
    </div>
    <label class="axk-check"><input v-model="form.token" type="checkbox" /> Sunucu anahtar (token) istiyor</label>
    <div aria-live="polite">
      <p v-if="error" class="axk-error">{{ error }}</p>
      <div v-for="c in codes" :key="c.name" class="axk-code">
        <div class="axk-head">
          <strong>{{ c.name }}</strong
          ><button type="button" @click="copy(c.name, c.code)">{{ copied === c.name ? 'Kopyalandı' : 'Kopyala' }}</button>
        </div>
        <pre><code>{{ c.code }}</code></pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
.axk { margin: 20px 0 24px; padding: 20px; border: 1px solid var(--vp-c-border); border-radius: 12px; background: var(--vp-c-bg-soft); }
.axk-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
.axk-fields .wide { grid-column: 1 / -1; }
.axk-fields label { font-size: 14px; font-weight: 600; }
.axk-fields input, .axk-fields select, .axk-fields textarea { display: block; width: 100%; min-height: 44px; margin-top: 6px; padding: 9px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--night); color: var(--chalk); font: 400 15px var(--vp-font-family-mono); }
.axk-fields select { font-family: var(--vp-font-family-base); }
.axk :is(input, select, textarea, button):focus-visible { outline: 2px solid var(--turf-hi); outline-offset: 2px; }
.axk-check { display: inline-flex; gap: 10px; align-items: center; min-height: 44px; margin-top: 6px; cursor: pointer; }
.axk-check input { width: 18px; height: 18px; accent-color: var(--turf-hi); }
.axk-code { margin-top: 12px; border-radius: 8px; background: var(--night); }
.axk-head { display: flex; justify-content: space-between; align-items: center; padding: 8px 8px 0 14px; }
.axk-head button { min-height: 36px; padding: 0 14px; border: 1px solid var(--line); border-radius: 6px; font-size: 14px; }
.axk-code pre { margin: 0; padding: 8px 14px 14px; overflow-x: auto; }
.axk-code code { padding: 0; background: none; font-size: 14px; line-height: 1.6; }
.axk-error { margin: 12px 0 0; color: var(--amber); }
@media (max-width: 480px) { .axk { padding: 14px; } .axk-code code { font-size: 13px; } }
</style>
