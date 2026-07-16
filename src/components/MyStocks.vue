<script setup>
import { computed, ref } from "vue";
import { portfolio } from "../data/portfolio.js";
import { useMarket } from "../data/useMarket.js";
import { fetchPrices } from "../data/fetchPrices.js";
import { fetchTwseFundamentals } from "../data/fetchTwse.js";

const market = useMarket();

const refreshing = ref(false);
const refreshError = ref("");
const lastUpdated = ref(null);

async function refreshPrices() {
  refreshing.value = true;
  refreshError.value = "";
  try {
    const symbols = portfolio.map((p) => p.symbol);
    const errors = [];
    const [results, twse] = await Promise.all([
      fetchPrices(symbols),
      fetchTwseFundamentals().catch((e) => {
        errors.push(e.message);
        return {};
      }),
    ]);
    for (const [symbol, result] of Object.entries(results)) {
      if (result.error) {
        errors.push(`${symbol}: ${result.error}`);
      } else {
        market[symbol].price = result.price;
      }
      const fund = twse[symbol];
      if (fund) {
        market[symbol].yield = fund.yield;
        // BWIBBU has no EPS field; derive it from price / PE when PE is known.
        if (fund.pe > 0) {
          market[symbol].eps =
            Math.round((market[symbol].price / fund.pe) * 100) / 100;
        }
      }
    }
    if (errors.length) refreshError.value = errors.join("; ");
    lastUpdated.value = new Date();
  } finally {
    refreshing.value = false;
  }
}

const rows = computed(() =>
  portfolio.map((p) => {
    const m = market[p.symbol] || {
      name: p.symbol,
      price: 0,
      yield: 0,
      eps: 0,
    };
    const marketValue = p.shares * m.price;
    const costValue = p.shares * p.cost;
    const gain = marketValue - costValue;
    const gainPct = costValue ? (gain / costValue) * 100 : 0;
    return { ...p, ...m, marketValue, costValue, gain, gainPct };
  }),
);

const totals = computed(() => {
  const marketValue = rows.value.reduce((s, r) => s + r.marketValue, 0);
  const costValue = rows.value.reduce((s, r) => s + r.costValue, 0);
  const gain = marketValue - costValue;
  const gainPct = costValue ? (gain / costValue) * 100 : 0;
  return { marketValue, costValue, gain, gainPct };
});

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}
</script>

<template>
  <div>
    <div class="mb-4 flex items-center gap-3">
      <button
        class="rounded-md border border-slate-700 bg-slate-800 px-4 py-2 hover:bg-slate-700 disabled:cursor-default disabled:opacity-50"
        :disabled="refreshing"
        @click="refreshPrices"
      >
        {{ refreshing ? "Refreshing…" : "Refresh Prices" }}
      </button>
      <span v-if="lastUpdated" class="text-xs text-slate-400">
        Updated {{ lastUpdated.toLocaleTimeString() }}
      </span>
      <span v-if="refreshError" class="text-xs text-red-400">{{
        refreshError
      }}</span>
    </div>
    <!-- Dashboard -->
    <div class="mb-6 flex flex-wrap gap-4">
      <div
        class="flex min-w-[140px] flex-col rounded-lg border border-slate-700 bg-slate-900 px-5 py-3"
      >
        <span class="text-xs opacity-70">Cost</span>
        <span class="text-lg font-semibold">{{ fmt(totals.costValue) }}</span>
      </div>
      <div
        class="flex min-w-[140px] flex-col rounded-lg border border-slate-700 bg-slate-900 px-5 py-3"
      >
        <span class="text-xs opacity-70">Market Value</span>
        <span class="text-lg font-semibold">{{ fmt(totals.marketValue) }}</span>
      </div>
      <div
        class="flex min-w-[140px] flex-col rounded-lg border border-slate-700 bg-slate-900 px-5 py-3"
        :class="totals.gain >= 0 ? 'text-emerald-400' : 'text-red-400'"
      >
        <span class="text-xs opacity-70">Gain / Loss</span>
        <span class="text-lg font-semibold"
          >{{ fmt(totals.gain) }} ({{ fmt(totals.gainPct) }}%)</span
        >
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th class="border-b border-slate-700 px-2 py-2 text-left">代號</th>
            <th class="border-b border-slate-700 px-2 py-2 text-left">
              股票名稱
            </th>
            <th class="border-b border-slate-700 px-2 py-2 text-right">股數</th>
            <th class="border-b border-slate-700 px-2 py-2 text-right">成本</th>
            <th class="border-b border-slate-700 px-2 py-2 text-right">現價</th>
            <th class="border-b border-slate-700 px-2 py-2 text-right">
              現金殖利率(%)
            </th>
            <th class="border-b border-slate-700 px-2 py-2 text-right">EPS</th>
            <th class="border-b border-slate-700 px-2 py-2 text-right">
              Market Value
            </th>
            <th class="border-b border-slate-700 px-2 py-2 text-right">
              Gain/Loss
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.symbol">
            <td class="border-b border-slate-800 px-2 py-2 text-left">
              {{ r.symbol }}
            </td>
            <td class="border-b border-slate-800 px-2 py-2 text-left">
              {{ r.name }}
            </td>
            <td class="border-b border-slate-800 px-2 py-2 text-right">
              {{ fmt(r.shares) }}
            </td>
            <td class="border-b border-slate-800 px-2 py-2 text-right">
              {{ fmt(r.cost) }}
            </td>
            <td class="border-b border-slate-800 px-2 py-2 text-right">
              {{ fmt(r.price) }}
            </td>
            <td class="border-b border-slate-800 px-2 py-2 text-right">
              {{ fmt(r.yield) }}
            </td>
            <td class="border-b border-slate-800 px-2 py-2 text-right">
              {{ fmt(r.eps) }}
            </td>
            <td class="border-b border-slate-800 px-2 py-2 text-right">
              {{ fmt(r.marketValue) }}
            </td>
            <td
              class="border-b border-slate-800 px-2 py-2 text-right"
              :class="r.gain >= 0 ? 'text-emerald-400' : 'text-red-400'"
            >
              {{ fmt(r.gain) }} ({{ fmt(r.gainPct) }}%)
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="mt-3 text-xs opacity-60">
      Click "Refresh Prices" to pull live prices (Yahoo) plus yield & EPS for
      TWSE-listed stocks (TWSE OpenAPI; ETFs and US tickers keep their last
      refreshed values).
    </p>
  </div>
</template>
