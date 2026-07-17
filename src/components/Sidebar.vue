<script setup>
import Icon from "./Icon.vue";

defineProps({
  modelValue: { type: String, required: true },
});
defineEmits(["update:modelValue"]);

const items = [
  { key: "my", label: "My Stocks", icon: "chart-bar" },
  { key: "screener", label: "High Yield Screener", icon: "adjustments" },
];
</script>

<template>
  <nav class="flex w-56 shrink-0 flex-col gap-2 border-r border-slate-800 bg-slate-900 py-4">
    <button
      v-for="item in items"
      :key="item.key"
      type="button"
      class="flex items-center gap-2 px-3 py-2 text-left text-sm transition-colors cursor-pointer"
      :class="
        modelValue === item.key
          ? 'bg-slate-900 font-semibold text-slate-300'
          : 'text-slate-300 hover:bg-slate-800'
      "
      @click="$emit('update:modelValue', item.key)"
    >
      <Icon :name="item.icon" />
      {{ item.label }}
    </button>
  </nav>
</template>
