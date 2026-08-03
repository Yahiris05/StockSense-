<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useStore } from '@/store/useStore'
import { useAuthStore } from '@/store/useAuthStore'

defineProps<{ visible: boolean }>()
const emit = defineEmits<{ (e: 'cerrar'): void }>()

const route = useRoute()
const { productosStockBajo } = useStore()
const authStore = useAuthStore()

interface ItemMenu {
  nombre: string
  ruta: string
  icono: string
  badge?: 'stockBajo'
  soloPlataforma?: boolean
}

interface GrupoMenu {
  titulo: string
  items: ItemMenu[]
}

const gruposMenu: GrupoMenu[] = [
  {
    titulo: 'Módulos Comerciales',
    items: [
      { nombre: 'Dashboard General', ruta: '/', icono: 'pi-chart-line' },
      { nombre: 'Catálogo & Inventario', ruta: '/productos', icono: 'pi-box' },
      { nombre: 'Registro de Ventas', ruta: '/ventas', icono: 'pi-shopping-cart' },
      { nombre: 'Predicciones & Compras', ruta: '/predicciones', icono: 'pi-sparkles', badge: 'stockBajo' },
    ],
  },
  {
    titulo: 'Administración Plataforma',
    items: [
      { nombre: 'Empresas Registradas', ruta: '/empresas', icono: 'pi-building', soloPlataforma: true },
      { nombre: 'Usuarios Plataforma', ruta: '/usuarios-plataforma', icono: 'pi-users', soloPlataforma: true },
    ],
  },
  {
    titulo: 'Mi Cuenta',
    items: [{ nombre: 'Perfil y Sesiones', ruta: '/perfil', icono: 'pi-user' }],
  },
]

function esActiva(ruta: string): boolean {
  return route.path === ruta
}
</script>

<template>
  <!-- Overlay para móviles -->
  <div
    v-if="visible"
    class="fixed inset-0 z-30 bg-black/40 lg:hidden"
    @click="emit('cerrar')"
  />

  <aside
    class="fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-slate-950 text-slate-100 border-r border-slate-800 transition-transform duration-300 lg:translate-x-0"
    :class="visible ? 'translate-x-0' : '-translate-x-full'"
  >
    <!-- Logo / marca -->
    <div class="flex items-center gap-3 px-6 py-5 border-b border-slate-800/80">
      <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 shadow-lg shadow-emerald-500/20">
        <i class="pi pi-box text-xl text-white" />
      </div>
      <div>
        <h1 class="text-base font-bold leading-tight text-white tracking-wide">StockSense</h1>
        <p class="text-[11px] text-emerald-400 font-medium">Análisis Predictivo SaaS</p>
      </div>
    </div>

    <!-- Navegacion -->
    <nav class="flex-1 overflow-y-auto space-y-6 px-3 py-4">
      <div v-for="(grupo, gIdx) in gruposMenu" :key="gIdx" class="space-y-1">
        <p class="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {{ grupo.titulo }}
        </p>
        <template v-for="item in grupo.items" :key="item.ruta">
          <RouterLink
            v-if="!item.soloPlataforma || authStore.esModoPlataforma.value"
            :to="item.ruta"
            class="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-200"
            :class="
              esActiva(item.ruta)
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            "
            @click="emit('cerrar')"
          >
            <i :class="['pi', item.icono, 'text-base']" />
            <span class="flex-1">{{ item.nombre }}</span>
            <span
              v-if="item.badge === 'stockBajo' && productosStockBajo.length"
              class="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white shadow-sm"
            >
              {{ productosStockBajo.length }}
            </span>
          </RouterLink>
        </template>
      </div>
    </nav>

    <!-- Footer con Usuario Activo y Logout -->
    <div class="border-t border-slate-800/80 p-4 bg-slate-900/50">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-3 min-w-0">
          <div
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-slate-950 font-bold text-xs shadow-sm"
          >
            {{ authStore.user.value?.nombreCompleto?.charAt(0) || 'U' }}
          </div>
          <div class="min-w-0">
            <p class="truncate text-xs font-semibold text-white">
              {{ authStore.user.value?.nombreCompleto || 'Usuario Autenticado' }}
            </p>
            <p class="truncate text-[10px] text-slate-400 font-mono">
              {{ authStore.user.value?.contexto || 'SaaS App' }}
            </p>
          </div>
        </div>

        <button
          class="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
          title="Cerrar Sesión"
          @click="authStore.logout()"
        >
          <i class="pi pi-power-off text-sm" />
        </button>
      </div>
    </div>
  </aside>
</template>
