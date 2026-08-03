<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import { authService } from '@/services/authService'

const correo = ref('')
const cargando = ref(false)
const mensajeExito = ref('')
const mensajeError = ref('')

async function handleForgotPassword() {
  if (!correo.value.trim()) {
    mensajeError.value = 'Por favor ingresa tu correo electrónico.'
    return
  }

  cargando.value = true
  mensajeError.value = ''
  mensajeExito.value = ''

  try {
    const res = await authService.forgotPassword({ email: correo.value.trim() })
    mensajeExito.value =
      res.message ||
      'Si el correo pertenece a una cuenta válida, recibirás un enlace de recuperación.'
  } catch (err: any) {
    mensajeError.value =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      'No se pudo procesar la solicitud. Intenta nuevamente.'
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
          <i class="pi pi-key text-2xl text-white" />
        </div>
        <h1 class="mt-4 text-2xl font-bold tracking-tight text-white">Recuperar Contraseña</h1>
        <p class="mt-1.5 text-sm text-slate-400">
          Ingresa tu correo para recibir instrucciones de restablecimiento
        </p>
      </div>

      <div class="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <form class="space-y-4" @submit.prevent="handleForgotPassword">
          <Message v-if="mensajeExito" severity="success" :closable="false" class="text-xs">
            {{ mensajeExito }}
          </Message>

          <Message v-if="mensajeError" severity="error" :closable="false" class="text-xs">
            {{ mensajeError }}
          </Message>

          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-300">Correo Electrónico</label>
            <div class="p-inputgroup">
              <span class="p-inputgroup-addon bg-slate-800 border-slate-700 text-slate-400">
                <i class="pi pi-envelope text-sm" />
              </span>
              <InputText
                v-model="correo"
                type="email"
                placeholder="ej. usuario@empresa.com"
                class="w-full bg-slate-950 text-sm text-white placeholder-slate-500 border-slate-700"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            :loading="cargando"
            label="Enviar Instrucciones"
            icon="pi pi-send"
            class="w-full !bg-emerald-500 hover:!bg-emerald-600 !border-none !py-3 !text-sm !font-semibold !rounded-xl"
          />

          <div class="pt-2 text-center">
            <RouterLink
              to="/login"
              class="text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              <i class="pi pi-arrow-left mr-1" /> Volver al Inicio de Sesión
            </RouterLink>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
