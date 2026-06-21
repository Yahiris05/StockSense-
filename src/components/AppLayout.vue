<script setup lang="ts">
/**
 * AppLayout - Estructura principal (sidebar + topbar + contenido)
 * --------------------------------------------------------------
 * Tambien actua como "puente" entre el Patron Observador y PrimeVue:
 * observa el arreglo reactivo de alertas del store y muestra un Toast
 * por cada alerta nueva generada tras registrar una venta.
 */
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import AppSidebar from './AppSidebar.vue'
import { useStore } from '@/store/useStore'

const route = useRoute()
const toast = useToast()
const { alertas } = useStore()

const sidebarVisible = ref(false)

// Linea base: no mostramos toasts por las alertas sembradas al inicio.
let alertasMostradas = alertas.value.length

// Observa nuevas alertas (efecto del Patron Observador) y las notifica.
watch(
  () => alertas.value.length,
  (nuevo) => {
    if (nuevo <= alertasMostradas) {
      alertasMostradas = nuevo
      return
    }
    // Las alertas se insertan al inicio del arreglo (unshift).
    const nuevas = alertas.value.slice(0, nuevo - alertasMostradas)
    for (const alerta of nuevas.reverse()) {
      toast.add({
        severity: alerta.tipo,
        summary: alerta.titulo,
        detail: alerta.mensaje,
        life: 4500,
      })
    }
    alertasMostradas = nuevo
  },
)
</script>

<template>
  <div class="min-h-screen">
    <AppSidebar :visible="sidebarVisible" @cerrar="sidebarVisible = false" />

    <!-- Contenedor desplazado a la derecha en pantallas grandes -->
    <div class="lg:pl-72">
      <!-- Topbar -->
      <header
        class="sticky top-0 z-20 flex items-center gap-4 border-b border-slate-200 bg-white/80 px-4 py-3.5 backdrop-blur sm:px-6"
      >
        <button
          class="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Abrir menu"
          @click="sidebarVisible = true"
        >
          <i class="pi pi-bars text-lg" />
        </button>
        <div class="flex-1">
          <h2 class="text-base font-semibold text-slate-800 sm:text-lg">
            {{ route.meta.titulo ?? 'StockSense' }}
          </h2>
        </div>
        <div class="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:flex">
          <span class="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          Datos simulados en memoria
        </div>
      </header>

      <!-- Contenido de la ruta -->
      <main class="p-4 sm:p-6">
        <RouterView v-slot="{ Component }">
          <Transition name="fade" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </main>
    </div>
  </div>
</template>
