<script setup lang="ts">
/**
 * AppLayout - Estructura principal (sidebar + topbar + contenido)
 * --------------------------------------------------------------
 * También actúa como puente entre el Patrón Observador y PrimeVue:
 * observa el arreglo reactivo de alertas del store y muestra un Toast
 * por cada alerta nueva generada tras registrar una venta.
 */
import { ref, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import Toast from 'primevue/toast'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import AppSidebar from './AppSidebar.vue'
import { useStore } from '@/store/useStore'
import { useAuthStore } from '@/store/useAuthStore'

const route = useRoute()
const toast = useToast()
const { alertas } = useStore()
const authStore = useAuthStore()

const sidebarVisible = ref(false)
const esRutaPublica = computed(() => route.meta.publica === true)

// Línea base: no mostramos toasts por las alertas sembradas al inicio.
let alertasMostradas = alertas.value.length

// Observa nuevas alertas (efecto del Patrón Observador) y las notifica vía Toast instantáneo
watch(
  () => alertas.value.length,
  (nuevo) => {
    if (nuevo <= alertasMostradas) {
      alertasMostradas = nuevo
      return
    }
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
  <div>
    <!-- Contenedor Toast de PrimeVue global -->
    <Toast position="top-right" />

    <!-- Si es ruta pública (Login / Forgot Password / Reset Password), no mostrar layout privado -->
    <template v-if="esRutaPublica">
      <RouterView />
    </template>

    <!-- Layout Privado Autenticado -->
    <template v-else>
      <div class="min-h-screen bg-slate-900 text-slate-50">
        <AppSidebar :visible="sidebarVisible" @cerrar="sidebarVisible = false" />

        <!-- Contenedor principal desplazado en desktop -->
        <div class="lg:pl-72 flex flex-col min-h-screen">
          <!-- Topbar -->
          <header
            class="sticky top-0 z-20 flex items-center justify-between border-b border-slate-800/40 bg-slate-900/60 px-6 py-4 backdrop-blur-md shadow-sm"
          >
            <div class="flex items-center gap-3">
              <button
                class="rounded-md p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
                aria-label="Abrir menu"
                title="Abrir menú lateral de navegación"
                @click="sidebarVisible = true"
              >
                <i class="pi pi-bars text-lg" />
              </button>
              <div>
                <h2 class="text-base font-serif font-bold text-slate-50 sm:text-lg tracking-wide">
                  {{ route.meta.titulo ?? 'StockSense' }}
                </h2>
              </div>
            </div>

            <!-- Contexto Activo y Datos Usuario Topbar -->
            <div class="flex items-center gap-3">
              <div class="hidden sm:flex items-center gap-2">
                <Tag
                  :value="
                    authStore.esModoPlataforma.value
                      ? 'Modo Plataforma'
                      : 'Empresa Activa'
                  "
                  :severity="authStore.esModoPlataforma.value ? 'warn' : 'info'"
                  class="!text-[10px] !font-bold !bg-[#c59b48]/10 !text-[#c59b48] !border !border-[#c59b48]/20"
                />
              </div>

              <RouterLink
                to="/perfil"
                class="flex items-center gap-2 rounded-md p-1.5 hover:bg-slate-800/50 transition-colors"
                title="Ver Mi Perfil"
              >
                <div
                  class="flex h-7 w-7 items-center justify-center rounded-md bg-[#c59b48] text-slate-950 font-bold text-xs shadow-sm"
                >
                  {{ authStore.user.value?.nombreCompleto?.charAt(0) || 'U' }}
                </div>
                <span class="hidden md:inline text-xs font-semibold text-slate-300">
                  {{ authStore.user.value?.nombreUsuario }}
                </span>
              </RouterLink>

              <Button
                icon="pi pi-power-off"
                severity="secondary"
                text
                rounded
                class="!p-2 text-slate-400 hover:!text-rose-500"
                title="Cerrar Sesión"
                @click="authStore.logout()"
              />
            </div>
          </header>

          <!-- Contenido de la Ruta con Transición Suave -->
          <main class="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto bg-transparent">
            <RouterView v-slot="{ Component }">
              <Transition name="fade" mode="out-in">
                <component :is="Component" />
              </Transition>
            </RouterView>
          </main>

          <!-- Footer General -->
          <footer class="border-t border-slate-800/60 bg-slate-900/20 py-4 px-6 text-center text-xs text-slate-500 font-sans font-medium">
            StockSense SaaS &bull; Proyecto Integrador II (UNIBE) &bull; Grupo #6
          </footer>
        </div>
      </div>
    </template>
  </div>
</template>
