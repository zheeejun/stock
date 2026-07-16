<script setup>
import { computed, reactive, ref } from "vue";
import { usePortfolio, addHolding, updateHolding, removeHolding } from "../data/usePortfolio.js";
import { useMarket } from "../data/useMarket.js";
import { fetchPrices } from "../data/fetchPrices.js";
import { fetchTwseFundamentals } from "../data/fetchTwse.js";
import Button from "../components/Button.vue";

const portfolio = usePortfolio();
const market = useMarket();

const refreshing = ref(false);
const refreshError = ref("");
const lastUpdated = ref(null);

// --- Add form ---
const showAddForm = ref(false);
const addForm = reactive({ symbol: "", name: "", shares: "", cost: "" });
const addError = ref("");
const validating = ref(false);

async function submitAdd() {
  addError.value = "";
  const symbol = addForm.symbol.trim();
  const shares = Number(addForm.shares);
  const cost = Number(addForm.cost);

  if (!symbol) return (addError.value = "請輸入股票代號");
  if (!(shares > 0)) return (addError.value = "購買數量必須為正數");
  if (!(cost > 0)) return (addError.value = "購買成本必須為正數");

  let name = addForm.name.trim();
  validating.value = true;
  try {
    if (!market[symbol]) {
      // Validate the symbol exists on TWSE/TPEx before adding.
      const fund = await fetchTwseFundamentals().catch(() => ({}));
      const info = fund[symbol];
      if (!info && !name) {
        addError.value = "找不到此股票代號，請確認代號是否正確，或手動輸入名稱";
        return;
      }
      market[symbol] = {
        name: name || info?.name || symbol,
        price: 0,
        yield: info?.yield || 0,
        eps: 0,
        pe: info?.pe || 0,
        pb: info?.pb || 0,
      };
    } else if (name) {
      market[symbol].name = name;
    }
    addHolding({ symbol, shares, cost });
    addForm.symbol = "";
    addForm.name = "";
    addForm.shares = "";
    addForm.cost = "";
    showAddForm.value = false;
  } finally {
    validating.value = false;
  }
}

// --- Edit ---
const editingSymbol = ref(null);
const editForm = reactive({ shares: "", cost: "" });

function startEdit(r) {
  editingSymbol.value = r.symbol;
  editForm.shares = r.shares;
  editForm.cost = r.cost;
}

function saveEdit(symbol) {
  const shares = Number(editForm.shares);
  const cost = Number(editForm.cost);
  if (!(shares > 0) || !(cost > 0)) return;
  updateHolding(symbol, { shares, cost });
  editingSymbol.value = null;
}

function cancelEdit() {
  editingSymbol.value = null;
}

// --- Delete ---
const confirmingSymbol = ref(null);

function confirmDelete(symbol) {
  confirmingSymbol.value = symbol;
}

function doDelete(symbol) {
  removeHolding(symbol);
  confirmingSymbol.value = null;
}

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
      if (!market[symbol]) market[symbol] = { name: symbol, price: 0, yield: 0, eps: 0, pe: 0, pb: 0 };
      if (result.error) {
        errors.push(`${symbol}: ${result.error}`);
      } else {
        market[symbol].price = result.price;
      }
      const fund = twse[symbol];
      if (fund) {
        market[symbol].yield = fund.yield;
        market[symbol].pe = fund.pe;
        market[symbol].pb = fund.pb;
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
      pe: 0,
      pb: 0,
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
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
}
</script>

<template src="./MyStocks.html"></template>
