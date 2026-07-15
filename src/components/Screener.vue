<script setup>
import { computed, ref } from 'vue'
import { useMarket } from '../data/useMarket.js'

const market = useMarket()

const minYield = ref(4)
const minEps = ref(0)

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

<template>
  <div>
    <div class="mb-5 flex gap-6">
      <label class="flex flex-col gap-1 text-xs">
        Min Yield %
        <input
          type="number"
          step="0.1"
          v-model.number="minYield"
          class="w-24 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"
        />
      </label>
      <label class="flex flex-col gap-1 text-xs">
        Min EPS
        <input
          type="number"
          step="0.01"
          v-model.number="minEps"
          class="w-24 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"
        />
      </label>
    </div>

    <div v-if="rows.length" class="overflow-x-auto">
      <table class="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th class="border-b border-slate-700 px-2 py-2 text-left">Symbol</th>
            <th class="border-b border-slate-700 px-2 py-2 text-left">Name</th>
            <th class="border-b border-slate-700 px-2 py-2 text-right">Price</th>
            <th class="border-b border-slate-700 px-2 py-2 text-right">Yield %</th>
            <th class="border-b border-slate-700 px-2 py-2 text-right">EPS</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.symbol">
            <td class="border-b border-slate-800 px-2 py-2 text-left">{{ r.symbol }}</td>
            <td class="border-b border-slate-800 px-2 py-2 text-left">{{ r.name }}</td>
            <td class="border-b border-slate-800 px-2 py-2 text-right">{{ fmt(r.price) }}</td>
            <td class="border-b border-slate-800 px-2 py-2 text-right">{{ fmt(r.yield) }}%</td>
            <td class="border-b border-slate-800 px-2 py-2 text-right">{{ fmt(r.eps) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="opacity-60">
      No stocks match this filter. Edit values on the "My Stocks" tab or lower the thresholds.
    </p>
  </div>
</template>
