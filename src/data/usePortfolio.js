import { reactive, watch } from 'vue'
import { portfolio as defaultPortfolio } from './portfolio.js'

const STORAGE_KEY = 'stock-app-portfolio'

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (Array.isArray(saved)) return saved
  } catch (e) {
    // ignore corrupt storage
  }
  return defaultPortfolio.map((p) => ({ ...p }))
}

const state = reactive(load())

watch(state, (val) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
}, { deep: true })

export function usePortfolio() {
  return state
}

export function addHolding({ symbol, shares, cost }) {
  const existing = state.find((p) => p.symbol === symbol)
  if (existing) {
    // Merge into existing holding: weighted-average cost.
    const totalShares = existing.shares + shares
    existing.cost = (existing.shares * existing.cost + shares * cost) / totalShares
    existing.shares = totalShares
  } else {
    state.push({ symbol, shares, cost })
  }
}

export function updateHolding(symbol, { shares, cost }) {
  const item = state.find((p) => p.symbol === symbol)
  if (item) {
    item.shares = shares
    item.cost = cost
  }
}

export function removeHolding(symbol) {
  const idx = state.findIndex((p) => p.symbol === symbol)
  if (idx !== -1) state.splice(idx, 1)
}
