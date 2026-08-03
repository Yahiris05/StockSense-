<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Message from 'primevue/message'
import { authService } from '@/services/authService'

const route = useRoute()
const router = useRouter()

const token = ref('')
const nuevaPassword = ref('')
const confirmarPassword = ref('')
const cargando = ref(false)
const mensajeExito = ref('')
const mensajeError = ref('')

onMounted(() => {
  if (route.query.token) {
    token.value = String(route.query.token)
  }
})

async function handleResetPassword() {
  if (!token.value.trim()) {
    mensajeError.value = 'El token de recuperación es requerido.'
    return
  }
  if (!nuevaPassword.value || nuevaPassword.value.length < 6) {
    mensajeError.value = 'La nueva contraseña debe tener al menos 6 caracteres.'
    return
  }
  if (nuevaPassword.value !== confirmarPassword.value) {
    mensajeError.value = 'Las contraseñas no coinciden.'
    return
  }

  cargando.value = true
  mensajeError.value = ''
  mensajeExito.value = ''

  try {
    await authService.resetPassword({
      token: token.value.trim(),
      newPassword: nuevaPassword.value,
      confirmNewPassword: confirmarPassword.value,
    })
    mensajeExito.value = 'Tu contraseña ha sido restablecida exitosamente. Redirigiendo...'
    setTimeout(() => {
      router.push('/login')
    }, 2000)
  } catch (err: any) {
    mensajeError.value =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      'Token inválido o expirado.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-950 p-4 sm:p-6 lg:p-8">
    <div class="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden">
      <div class="h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />
    </div>

    <div class="relative z-10 w-full max-w-md space-y-6">
      <div class="text-center">
        <div
          class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 shadow-xl shadow-emerald-500/30"
        >
          <i class="pi pi-shield text-2xl text-white" />
        </div>
        <h1 class="mt-4 text-2xl font-bold tracking-tight text-white">Restablecer Contraseña</h1>
        <p class="mt-1.5 text-sm text-slate-400">Ingresa tu nueva contraseña para acceder a StockSense</p>
      </div>

      <div class="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <form class="space-y-4" @submit.prevent="handleResetPassword">
          <Message v-if="mensajeExito" severity="success" :closable="false" class="text-xs">
            {{ mensajeExito }}
          </Message>

          <Message v-if="mensajeError" severity="error" :closable="false" class="text-xs">
            {{ mensajeError }}
          </Message>

          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-300">Token de Recuperación</label>
            <InputText
              v-model="token"
              placeholder="Ingresa o pega tu token"
              class="w-full bg-slate-950 text-sm text-white border-slate-700"
              required
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-300">Nueva Contraseña</label>
            <Password
              v-model="nuevaPassword"
              placeholder="••••••••"
              toggleMask
              class="w-full"
              inputClass="w-full bg-slate-950 text-sm text-white border-slate-700"
              required
            />
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-300">Confirmar Nueva Contraseña</label>
            <Password
              v-model="confirmarPassword"
              placeholder="••••••••"
              :feedback="false"
              toggleMask
              class="w-full"
              inputClass="w-full bg-slate-950 text-sm text-white border-slate-700"
              required
            />
          </div>

          <Button
            type="submit"
            :loading="cargando"
            label="Actualizar Contraseña"
            icon="pi pi-check"
            class="w-full !bg-emerald-500 hover:!bg-emerald-600 !border-none !py-3 !text-sm !font-semibold !rounded-xl"
          />

          <div class="pt-2 text-center">
            <RouterLink to="/login" class="text-xs font-medium text-slate-400 hover:text-white transition-colors">
              Cancelar y volver
            </RouterLink>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
