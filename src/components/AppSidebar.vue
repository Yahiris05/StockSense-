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
  soloEmpresa?: boolean
}

interface GrupoMenu {
  titulo: string
  soloPlataforma?: boolean
  soloEmpresa?: boolean
  items: ItemMenu[]
}

const gruposMenu: GrupoMenu[] = [
  {
    titulo: 'Principal',
    items: [
      { nombre: 'Dashboard General', ruta: '/', icono: 'pi-chart-line' },
    ],
  },
  {
    titulo: 'Catálogos Base',
    soloEmpresa: true,
    items: [
      { nombre: 'Productos', ruta: '/productos', icono: 'pi-box' },
      { nombre: 'Categorías', ruta: '/categorias', icono: 'pi-tags' },
      { nombre: 'Unidades de Medida', ruta: '/unidades-medida', icono: 'pi-calculator' },
      { nombre: 'Proveedores', ruta: '/proveedores', icono: 'pi-truck' },
      { nombre: 'Almacenes', ruta: '/almacenes', icono: 'pi-home' },
    ],
  },
  {
    titulo: 'Operaciones Comerciales',
    soloEmpresa: true,
    items: [
      { nombre: 'Stock e Inventario', ruta: '/inventario', icono: 'pi-database' },
      { nombre: 'Registro de Ventas', ruta: '/ventas', icono: 'pi-shopping-cart' },
      { nombre: 'Gestión de Compras', ruta: '/compras', icono: 'pi-shopping-bag' },
      { nombre: 'Transferencias', ruta: '/transferencias', icono: 'pi-arrows-h' },
      { nombre: 'Devoluciones', ruta: '/devoluciones', icono: 'pi-undo' },
    ],
  },
  {
    titulo: 'Inteligencia de Negocio',
    soloEmpresa: true,
    items: [
      { nombre: 'Predicciones & Compras', ruta: '/predicciones', icono: 'pi-sparkles', badge: 'stockBajo' },
      { nombre: 'Asistente IA', ruta: '/asistente-ia', icono: 'pi-comments' },
      { nombre: 'Alertas del Sistema', ruta: '/alertas', icono: 'pi-bell' },
      { nombre: 'Notificaciones', ruta: '/notificaciones', icono: 'pi-inbox' },
      { nombre: 'Importaciones CSV', ruta: '/importaciones', icono: 'pi-upload' },
    ],
  },
  {
    titulo: 'Administración Empresa',
    soloEmpresa: true,
    items: [
      { nombre: 'Usuarios & Personal', ruta: '/usuarios-empresa', icono: 'pi-users' },
      { nombre: 'Roles & Permisos', ruta: '/roles-empresa', icono: 'pi-shield' },
      { nombre: 'Configuración Empresa', ruta: '/configuracion', icono: 'pi-cog' },
    ],
  },
  {
    titulo: 'Administración Plataforma',
    soloPlataforma: true,
    items: [
      { nombre: 'Empresas Registradas', ruta: '/empresas', icono: 'pi-building', soloPlataforma: true },
      { nombre: 'Usuarios Plataforma', ruta: '/usuarios-plataforma', icono: 'pi-users', soloPlataforma: true },
      { nombre: 'Tipos de Negocio', ruta: '/tipos-negocio', icono: 'pi-briefcase', soloPlataforma: true },
      { nombre: 'Roles Plataforma', ruta: '/roles-plataforma', icono: 'pi-lock', soloPlataforma: true },
    ],
  },
  {
    titulo: 'Mi Cuenta',
    items: [
      { nombre: 'Perfil y Sesiones', ruta: '/perfil', icono: 'pi-user' },
    ],
  },
]

function esActiva(ruta: string): boolean {
  return route.path === ruta
}

function mostrarGrupo(grupo: GrupoMenu): boolean {
  if (grupo.soloPlataforma && !authStore.esModoPlataforma.value) return false
  if (grupo.soloEmpresa && authStore.esModoPlataforma.value) return false
  return true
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

    <!-- Navegación -->
    <nav class="flex-1 overflow-y-auto space-y-5 px-3 py-4">
      <template v-for="(grupo, gIdx) in gruposMenu" :key="gIdx">
        <div v-if="mostrarGrupo(grupo)" class="space-y-1">
          <p class="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {{ grupo.titulo }}
          </p>
          <template v-for="item in grupo.items" :key="item.ruta">
            <RouterLink
              v-if="(!item.soloPlataforma || authStore.esModoPlataforma.value) && (!item.soloEmpresa || !authStore.esModoPlataforma.value)"
              :to="item.ruta"
              class="group flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-200"
              :class="
                esActiva(item.ruta)
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              "
              @click="emit('cerrar')"
            >
              <i :class="['pi', item.icono, 'text-sm']" />
              <span class="flex-1 truncate">{{ item.nombre }}</span>
              <span
                v-if="item.badge === 'stockBajo' && productosStockBajo.length"
                class="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-bold text-white shadow-sm"
              >
                {{ productosStockBajo.length }}
              </span>
            </RouterLink>
          </template>
        </div>
      </template>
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
