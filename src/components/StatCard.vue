<script setup lang="ts">
/**
 * StatCard - Tarjeta de metrica para el Dashboard
 * --------------------------------------------------------------
 * Componente de presentacion reutilizable. Muestra un icono, un titulo,
 * un valor destacado y un subtitulo opcional.
 */
import { computed } from 'vue'

const props = defineProps<{
  titulo: string
  valor: string | number
  icono: string
  /** Clases de color tailwind para el icono (ej. 'bg-emerald-100 text-emerald-600'). */
  colorIcono?: string
  subtitulo?: string
}>()

const computedColorIcono = computed(() => {
  if (!props.colorIcono) return 'bg-[#c59b48]/10 text-[#c59b48]'
  const c = props.colorIcono
  if (c.includes('text-emerald-600') || c.includes('text-emerald-500')) return 'bg-emerald-500/10 text-emerald-500'
  if (c.includes('text-red-600') || c.includes('text-red-500')) return 'bg-red-500/10 text-red-500'
  if (c.includes('text-amber-600') || c.includes('text-amber-500')) return 'bg-amber-500/10 text-amber-500'
  return 'bg-[#c59b48]/10 text-[#c59b48]'
})
</script>

<template>
  <div class="rounded-md border border-slate-700/40 bg-slate-800/40 p-5 shadow-lg shadow-black/20 transition-all duration-300 hover:border-[#c59b48]/30 hover:shadow-black/40 hover:scale-[1.01]">
    <div class="flex items-start justify-between">
      <div class="min-w-0">
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-400 font-sans">{{ titulo }}</p>
        <p class="mt-2 text-2xl font-bold tracking-tight text-slate-50 font-sans">{{ valor }}</p>
        <p v-if="subtitulo" class="mt-1 text-xs text-slate-500 font-sans">{{ subtitulo }}</p>
      </div>
      <div
        class="flex h-11 w-11 shrink-0 items-center justify-center rounded-md"
        :class="computedColorIcono"
      >
        <i :class="['pi', icono, 'text-lg']" />
      </div>
    </div>
  </div>
</template>
