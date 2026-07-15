<script setup>
import { ref } from 'vue'
import MyStocks from './components/MyStocks.vue'
import Screener from './components/Screener.vue'

const tab = ref('my')
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 py-8 text-left">
    <h1 class="mb-4 text-2xl font-semibold">Stock Selection</h1>
    <nav class="mb-6 flex gap-2">
      <button
        class="rounded-md border px-4 py-2 transition-colors"
        :class="tab === 'my'
          ? 'border-emerald-500 bg-emerald-500 font-semibold text-slate-950'
          : 'border-slate-700 bg-slate-800 hover:bg-slate-700'"
        @click="tab = 'my'"
      >
        My Stocks
      </button>
      <button
        class="rounded-md border px-4 py-2 transition-colors"
        :class="tab === 'screener'
          ? 'border-emerald-500 bg-emerald-500 font-semibold text-slate-950'
          : 'border-slate-700 bg-slate-800 hover:bg-slate-700'"
        @click="tab = 'screener'"
      >
        High Yield Screener
      </button>
    </nav>
    <MyStocks v-if="tab === 'my'" />
    <Screener v-else />
  </div>
</template>
