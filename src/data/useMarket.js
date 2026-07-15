import { reactive, watch } from 'vue'
import { market as defaultMarket } from './market.js'

const STORAGE_KEY = 'stock-app-market-data'

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (saved) return { ...defaultMarket, ...saved }
  } catch (e) {
    // ignore corrupt storage
  }
  return { ...defaultMarket }
}

const state = reactive(load())

watch(state, (val) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
}, { deep: true })

export function useMarket() {
  return state
}
