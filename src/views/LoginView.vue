<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import { useAuthStore } from '@/store/useAuthStore'
import type { ContextoAccesoDisponibleDto } from '@/types'

const router = useRouter()
const authStore = useAuthStore()

const usuarioOCorreo = ref('')
const password = ref('')
const errorMsg = ref('')
const cargando = ref(false)

// Estado del Modal de Selección de Contexto
const mostrarModalContexto = ref(false)
const contextos = ref<ContextoAccesoDisponibleDto | null>(null)
const tipoContextoSeleccionado = ref<'plataforma' | 'empresa'>('plataforma')
const empresaIdSeleccionada = ref<string | null>(null)

async function handleLogin() {
  if (!usuarioOCorreo.value.trim() || !password.value) {
    errorMsg.value = 'Por favor ingresa tu usuario/correo y contraseña.'
    return
  }

  cargando.value = true
  errorMsg.value = ''

  try {
    const resultado = await authStore.login({
      identificador: usuarioOCorreo.value.trim(),
      password: password.value,
    })

    if (resultado.requiereContexto && resultado.contextos) {
      contextos.value = resultado.contextos
      if (resultado.contextos.accesoPlataforma) {
        tipoContextoSeleccionado.value = 'plataforma'
      } else if (resultado.contextos.empresas?.length) {
        tipoContextoSeleccionado.value = 'empresa'
        empresaIdSeleccionada.value = resultado.contextos.empresas[0].empresaId
      }
      mostrarModalContexto.value = true
    } else if (resultado.debeCambiarPassword || authStore.user.value?.debeCambiarPassword) {
      router.push('/perfil?forced=true')
    } else {
      router.push('/')
    }
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al iniciar sesión. Revisa tus credenciales.'
  } finally {
    cargando.value = false
  }
}

async function confirmarContexto() {
  cargando.value = true
  errorMsg.value = ''

  try {
    await authStore.seleccionarContexto({
      contexto: tipoContextoSeleccionado.value,
      empresaId: tipoContextoSeleccionado.value === 'empresa' ? empresaIdSeleccionada.value : null,
    })
    mostrarModalContexto.value = false
    if (authStore.user.value?.debeCambiarPassword) {
      router.push('/perfil?forced=true')
    } else {
      router.push('/')
    }
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al establecer el contexto.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-950 p-4 sm:p-6 lg:p-8">
    <div class="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden">
      <div class="h-[500px] w-[500px] rounded-full bg-[#c59b48]/3 blur-[120px]" />
      <div class="h-[400px] w-[400px] rounded-full bg-[#c59b48]/1 blur-[100px]" />
    </div>

    <div class="relative z-10 w-full max-w-md space-y-6">
      <div class="text-center">
        <div class="mx-auto flex justify-center mb-2">
          <img src="/image.png" alt="StockSense Logo" class="h-28 w-auto object-contain rounded-lg" />
        </div>
        <h1 class="mt-2 text-2xl font-serif font-bold tracking-tight text-white sm:text-3xl">StockSense</h1>
        <p class="mt-1 text-sm text-slate-400">
          Plataforma SaaS de Análisis Predictivo de Inventarios
        </p>
      </div>

      <div class="rounded-lg border border-slate-800 bg-slate-900/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8 shadow-black/80">
        <h2 class="text-lg font-serif font-bold text-white">Iniciar Sesión</h2>
        <p class="mt-1 text-xs text-slate-400 font-sans">Ingresa tus credenciales de acceso al sistema</p>

        <form class="mt-6 space-y-4" @submit.prevent="handleLogin">
          <Message v-if="errorMsg" severity="error" :closable="false" class="text-xs">
            {{ errorMsg }}
          </Message>

          <div>
            <label class="mb-1.5 block text-xs font-semibold text-slate-300 font-sans">Usuario o Correo</label>
            <div class="p-inputgroup">
              <span class="p-inputgroup-addon bg-slate-800 border-slate-700 text-slate-400">
                <i class="pi pi-user text-sm" />
              </span>
              <InputText
                v-model="usuarioOCorreo"
                placeholder="ej. admin@stocksense.com o admin"
                class="w-full bg-slate-950 text-sm text-white placeholder-slate-500 border-slate-700 focus:border-[#c59b48]"
                required
              />
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="text-xs font-semibold text-slate-300 font-sans">Contraseña</label>
              <RouterLink
                to="/forgot-password"
                class="text-xs font-medium text-[#c59b48] hover:text-[#d1a660] transition-colors font-sans"
              >
                ¿Olvidaste tu contraseña?
              </RouterLink>
            </div>
            <div class="p-inputgroup">
              <span class="p-inputgroup-addon bg-slate-800 border-slate-700 text-slate-400">
                <i class="pi pi-lock text-sm" />
              </span>
              <Password
                v-model="password"
                placeholder="••••••••"
                :feedback="false"
                toggleMask
                class="w-full"
                inputClass="w-full bg-slate-950 text-sm text-white border-slate-700 focus:border-[#c59b48]"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            :loading="cargando"
            label="Ingresar al Sistema"
            icon="pi pi-sign-in"
            class="w-full !bg-[#c59b48] hover:!bg-[#b5853c] !text-slate-950 !border-none !py-3 !text-sm !font-semibold !rounded-md !shadow-lg !shadow-black/20"
          />
        </form>
      </div>

      <p class="text-center text-xs text-slate-500 font-sans">
        StockSense v1.0 &bull; Proyecto Integrador II &bull; Grupo #6
      </p>
    </div>

    <!-- Modal Seleccionar Contexto Multitenant -->
    <Dialog
      v-model:visible="mostrarModalContexto"
      header="Seleccionar Contexto de Trabajo"
      modal
      :closable="false"
      class="w-full max-w-lg bg-slate-900 text-white border border-slate-800"
    >
      <div class="py-2 space-y-4">
        <p class="text-sm text-slate-300">
          Tu cuenta posee múltiples opciones de acceso. Selecciona el contexto con el que deseas ingresar:
        </p>

        <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
          <!-- Opcion Plataforma -->
          <div
            v-if="contextos?.accesoPlataforma"
            class="p-3.5 rounded-md border cursor-pointer transition-all flex items-center justify-between"
            :class="
              tipoContextoSeleccionado === 'plataforma'
                ? 'border-[#c59b48] bg-[#c59b48]/10 text-white'
                : 'border-slate-800 bg-slate-950/50 hover:border-slate-700 text-slate-300'
            "
            @click="tipoContextoSeleccionado = 'plataforma'"
          >
            <div class="flex items-center gap-3">
              <i class="pi pi-shield text-[#c59b48] text-lg" />
              <div>
                <p class="text-sm font-semibold">Modo Administración Plataforma</p>
                <p class="text-xs text-slate-400">Acceso global a empresas y usuarios</p>
              </div>
            </div>
            <i v-if="tipoContextoSeleccionado === 'plataforma'" class="pi pi-check-circle text-[#c59b48] text-lg" />
          </div>

          <!-- Opciones Empresas -->
          <div
            v-for="emp in contextos?.empresas"
            :key="emp.empresaId"
            class="p-3.5 rounded-md border cursor-pointer transition-all flex items-center justify-between"
            :class="
              tipoContextoSeleccionado === 'empresa' && empresaIdSeleccionada === emp.empresaId
                ? 'border-[#c59b48] bg-[#c59b48]/10 text-white'
                : 'border-slate-800 bg-slate-950/50 hover:border-slate-700 text-slate-300'
            "
            @click="
              tipoContextoSeleccionado = 'empresa';
              empresaIdSeleccionada = emp.empresaId;
            "
          >
            <div class="flex items-center gap-3">
              <i class="pi pi-building text-[#c59b48] text-lg" />
              <div>
                <p class="text-sm font-semibold">{{ emp.nombreComercial }}</p>
                <p class="text-xs text-slate-400">Contexto de Empresa Operativa</p>
              </div>
            </div>
            <i
              v-if="tipoContextoSeleccionado === 'empresa' && empresaIdSeleccionada === emp.empresaId"
              class="pi pi-check-circle text-[#c59b48] text-lg"
            />
          </div>
        </div>
      </div>

      <template #footer>
        <Button
          label="Continuar"
          icon="pi pi-check"
          :loading="cargando"
          class="!bg-[#c59b48] hover:!bg-[#b5853c] !text-slate-950 !border-none !rounded-md"
          @click="confirmarContexto"
        />
      </template>
    </Dialog>
  </div>
</template>
