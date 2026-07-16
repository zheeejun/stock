<script setup>
import { computed, ref } from 'vue'
import { useMarket } from '../data/useMarket.js'
import Button from '../components/Button.vue'

const market = useMarket()

const minYield = ref(4)
const minEps = ref(0)

function resetFilters() {
  minYield.value = 4
  minEps.value = 0
}

const rows = computed(() =>
  Object.entries(market)
    .map(([symbol, m]) => ({ symbol, ...m }))
    .filter((r) => r.yield >= minYield.value && r.eps >= minEps.value)
    .sort((a, b) => b.yield - a.yield)
)

function fmt(n) {
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })
}
</script>

<template src="./Screener.html"></template>
