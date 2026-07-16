<script setup>
defineProps({
  variant: {
    type: String,
    default: "default",
    validator: (v) => ["default", "primary", "tab", "link", "link-danger"].includes(v),
  },
  active: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
});

const base = "transition-colors disabled:cursor-default disabled:opacity-50";
const variants = {
  default:
    "rounded-md border border-slate-700 bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700",
  primary:
    "rounded-md border border-emerald-600 bg-emerald-600 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-500",
  tab: "rounded-md border px-4 py-2 text-sm",
  link: "text-sm text-slate-300 hover:underline",
  "link-danger": "text-sm text-red-400 hover:underline",
};
const tabActive =
  "border-emerald-500 bg-emerald-500 font-semibold text-slate-950";
const tabInactive = "border-slate-700 bg-slate-800 hover:bg-slate-700";
</script>

<template>
  <button
    :disabled="disabled"
    :class="[base, variants[variant], variant === 'tab' && (active ? tabActive : tabInactive)]"
  >
    <slot />
  </button>
</template>
