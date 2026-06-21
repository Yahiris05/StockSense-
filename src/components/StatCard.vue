<script setup lang="ts">
/**
 * StatCard - Tarjeta de metrica para el Dashboard
 * --------------------------------------------------------------
 * Componente de presentacion reutilizable. Muestra un icono, un titulo,
 * un valor destacado y un subtitulo opcional.
 */
defineProps<{
  titulo: string
  valor: string | number
  icono: string
  /** Clases de color tailwind para el icono (ej. 'bg-emerald-100 text-emerald-600'). */
  colorIcono?: string
  subtitulo?: string
}>()
</script>

<template>
  <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
    <div class="flex items-start justify-between">
      <div class="min-w-0">
        <p class="text-sm font-medium text-slate-500">{{ titulo }}</p>
        <p class="mt-2 text-2xl font-bold tracking-tight text-slate-800">{{ valor }}</p>
        <p v-if="subtitulo" class="mt-1 text-xs text-slate-400">{{ subtitulo }}</p>
      </div>
      <div
        class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
        :class="colorIcono ?? 'bg-emerald-100 text-emerald-600'"
      >
        <i :class="['pi', icono, 'text-lg']" />
      </div>
    </div>
  </div>
</template>
