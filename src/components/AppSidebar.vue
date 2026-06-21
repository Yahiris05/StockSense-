<script setup lang="ts">
/**
 * AppSidebar - Barra lateral de navegacion
 * --------------------------------------------------------------
 * Menu funcional con resaltado de ruta activa. En moviles se muestra
 * como panel deslizante controlado por la prop `visible`.
 */
import { useRoute } from 'vue-router'
import { useStore } from '@/store/useStore'

defineProps<{ visible: boolean }>()
const emit = defineEmits<{ (e: 'cerrar'): void }>()

const route = useRoute()
const { productosStockBajo } = useStore()

interface ItemMenu {
  nombre: string
  ruta: string
  icono: string
  /** Muestra un badge con el numero de alertas (solo predicciones/ventas). */
  badge?: 'stockBajo'
}

const items: ItemMenu[] = [
  { nombre: 'Dashboard', ruta: '/', icono: 'pi-chart-line' },
  { nombre: 'Registro de Ventas', ruta: '/ventas', icono: 'pi-shopping-cart' },
  { nombre: 'Predicciones', ruta: '/predicciones', icono: 'pi-sparkles', badge: 'stockBajo' },
]

function esActiva(ruta: string): boolean {
  return route.path === ruta
}
</script>

<template>
  <!-- Overlay para moviles -->
  <div
    v-if="visible"
    class="fixed inset-0 z-30 bg-black/40 lg:hidden"
    @click="emit('cerrar')"
  />

  <aside
    class="fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-slate-900 text-slate-100 transition-transform duration-300 lg:translate-x-0"
    :class="visible ? 'translate-x-0' : '-translate-x-full'"
  >
    <!-- Logo / marca -->
    <div class="flex items-center gap-3 px-6 py-6">
      <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 shadow-lg shadow-emerald-500/30">
        <i class="pi pi-box text-xl text-white" />
      </div>
      <div>
        <h1 class="text-lg font-bold leading-none">StockSense</h1>
        <p class="mt-1 text-xs text-slate-400">Analisis Predictivo</p>
      </div>
    </div>

    <!-- Navegacion -->
    <nav class="flex-1 space-y-1 px-3 py-4">
      <p class="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        Menu principal
      </p>
      <RouterLink
        v-for="item in items"
        :key="item.ruta"
        :to="item.ruta"
        class="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
        :class="
          esActiva(item.ruta)
            ? 'bg-emerald-500/15 text-emerald-400'
            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
        "
        @click="emit('cerrar')"
      >
        <i :class="['pi', item.icono, 'text-base']" />
        <span class="flex-1">{{ item.nombre }}</span>
        <span
          v-if="item.badge === 'stockBajo' && productosStockBajo.length"
          class="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-bold text-white"
        >
          {{ productosStockBajo.length }}
        </span>
      </RouterLink>
    </nav>

    <!-- Pie de la barra -->
    <div class="border-t border-slate-800 px-6 py-4">
      <div class="flex items-center gap-3">
        <div class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold">
          G6
        </div>
        <div class="min-w-0">
          <p class="truncate text-sm font-medium">Grupo #6 · PI II</p>
          <p class="truncate text-xs text-slate-400">Prototipo funcional</p>
        </div>
      </div>
    </div>
  </aside>
</template>
