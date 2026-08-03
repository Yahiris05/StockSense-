<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Message from 'primevue/message'
import Tag from 'primevue/tag'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { useAuthStore } from '@/store/useAuthStore'
import { authService } from '@/services/authService'
import type { UserSessionDto } from '@/types'

const authStore = useAuthStore()

// Pestaña activa
const tabActiva = ref<'perfil' | 'password' | 'email' | 'sesiones'>('perfil')

// Computed para propiedades del usuario
const usuarioActual = computed(() => authStore.user.value)

// State Cambiar Contraseña
const passActual = ref('')
const passNueva = ref('')
const passConfirmar = ref('')
const cargandoPass = ref(false)
const msgPassExito = ref('')
const msgPassError = ref('')

// State Sesiones
const sesiones = ref<UserSessionDto[]>([])
const cargandoSesiones = ref(false)
const msgSesion = ref('')

// State Verificación de Correo
const cargandoEmailVerif = ref(false)
const msgEmailVerif = ref('')
const tokenVerifInput = ref('')
const cargandoConfirmVerif = ref(false)

import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

onMounted(() => {
  if (route.query.forced === 'true' || authStore.user.value?.debeCambiarPassword) {
    tabActiva.value = 'password'
    msgPassError.value = 'Por motivos de seguridad, tu cuenta requiere un cambio de contraseña obligatorio antes de continuar.'
  }
  cargarSesiones()
})

async function cargarSesiones() {
  cargandoSesiones.value = true
  try {
    sesiones.value = await authService.getSessions()
  } catch (err: any) {
    // Silencioso en caso de fallback
  } finally {
    cargandoSesiones.value = false
  }
}

async function handleCambiarPassword() {
  if (!passActual.value || !passNueva.value) {
    msgPassError.value = 'Completa todos los campos.'
    return
  }
  if (passNueva.value !== passConfirmar.value) {
    msgPassError.value = 'La nueva contraseña y la confirmación no coinciden.'
    return
  }

  cargandoPass.value = true
  msgPassError.value = ''
  msgPassExito.value = ''

  try {
    await authService.changePassword({
      currentPassword: passActual.value,
      newPassword: passNueva.value,
      confirmNewPassword: passConfirmar.value,
    })
    msgPassExito.value = 'Contraseña actualizada correctamente.'
    authStore.marcarPasswordCambiada()
    passActual.value = ''
    passNueva.value = ''
    passConfirmar.value = ''
    cargarSesiones()
    if (route.query.forced === 'true') {
      setTimeout(() => {
        router.push('/')
      }, 1200)
    }
  } catch (err: any) {
    msgPassError.value =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      'Error al cambiar contraseña.'
  } finally {
    cargandoPass.value = false
  }
}

async function revocarSesion(sessionId: string) {
  try {
    await authService.revokeSession(sessionId)
    msgSesion.value = 'Sesión revocada exitosamente.'
    cargarSesiones()
  } catch (err: any) {
    msgSesion.value = 'No se pudo revocar la sesión.'
  }
}

async function cerrarTodasLasSesiones() {
  try {
    await authService.logoutAll()
    msgSesion.value = 'Todas las demás sesiones han sido cerradas.'
    cargarSesiones()
  } catch (err: any) {
    msgSesion.value = 'Error al cerrar todas las sesiones.'
  }
}

async function solicitarVerificacionCorreo() {
  cargandoEmailVerif.value = true
  msgEmailVerif.value = ''
  try {
    const res = await authService.sendEmailVerification()
    msgEmailVerif.value = res.message || 'Instrucciones enviadas a tu correo.'
  } catch (err: any) {
    msgEmailVerif.value = 'Error al enviar código de verificación.'
  } finally {
    cargandoEmailVerif.value = false
  }
}

async function confirmarVerificacionCorreo() {
  if (!tokenVerifInput.value.trim()) return
  cargandoConfirmVerif.value = true
  try {
    await authService.confirmEmailVerification({ token: tokenVerifInput.value.trim() })
    msgEmailVerif.value = '¡Correo verificado con éxito!'
    authStore.recargarPerfil()
  } catch (err: any) {
    msgEmailVerif.value = 'Token de verificación inválido o expirado.'
  } finally {
    cargandoConfirmVerif.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header del Perfil -->
    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div
            class="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-white font-bold text-2xl shadow-lg"
          >
            {{ usuarioActual?.nombreCompleto?.charAt(0) || 'U' }}
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900">
              {{ usuarioActual?.nombreCompleto || 'Usuario StockSense' }}
            </h1>
            <p class="text-xs text-slate-500 font-mono mt-0.5">
              @{{ usuarioActual?.nombreUsuario }} &bull; {{ usuarioActual?.correo }}
            </p>
            <div class="flex flex-wrap gap-2 mt-2">
              <Tag
                :value="'Contexto: ' + (usuarioActual?.contexto || 'Desconocido')"
                severity="info"
                class="!text-xs"
              />
              <Tag
                v-for="r in usuarioActual?.roles"
                :key="r"
                :value="r"
                severity="success"
                class="!text-xs"
              />
            </div>
          </div>
        </div>

        <Button
          label="Cerrar Sesión Activa"
          icon="pi pi-power-off"
          severity="danger"
          outlined
          class="!text-xs"
          @click="authStore.logout()"
        />
      </div>
    </div>

    <!-- Pestañas Personalizadas -->
    <div class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <!-- Selector de Pestañas -->
      <div class="flex border-b border-slate-200 bg-slate-50 px-4 pt-2 overflow-x-auto">
        <button
          class="px-4 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap"
          :class="
            tabActiva === 'perfil'
              ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          "
          @click="tabActiva = 'perfil'"
        >
          <i class="pi pi-user" /> Información Personal
        </button>

        <button
          class="px-4 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap"
          :class="
            tabActiva === 'password'
              ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          "
          @click="tabActiva = 'password'"
        >
          <i class="pi pi-key" /> Cambiar Contraseña
        </button>

        <button
          class="px-4 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap"
          :class="
            tabActiva === 'email'
              ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          "
          @click="tabActiva = 'email'"
        >
          <i class="pi pi-envelope" /> Verificación de Correo
        </button>

        <button
          class="px-4 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap"
          :class="
            tabActiva === 'sesiones'
              ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          "
          @click="tabActiva = 'sesiones'"
        >
          <i class="pi pi-desktop" /> Gestión de Sesiones
        </button>
      </div>

      <!-- Contenido Pestañas -->
      <div class="p-6">
        <!-- Tab 1: Información General -->
        <div v-if="tabActiva === 'perfil'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-1">
            <label class="text-xs font-semibold text-slate-500 uppercase">Nombre Completo</label>
            <InputText :value="usuarioActual?.nombreCompleto" readonly class="w-full bg-slate-50" />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-semibold text-slate-500 uppercase">Nombre de Usuario</label>
            <InputText :value="usuarioActual?.nombreUsuario" readonly class="w-full bg-slate-50" />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-semibold text-slate-500 uppercase">Correo Electrónico</label>
            <InputText :value="usuarioActual?.correo" readonly class="w-full bg-slate-50" />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-semibold text-slate-500 uppercase">ID de Usuario</label>
            <InputText :value="usuarioActual?.usuarioId" readonly class="w-full bg-slate-50 font-mono text-xs" />
          </div>
          <div class="md:col-span-2 space-y-1">
            <label class="text-xs font-semibold text-slate-500 uppercase">Permisos Asignados</label>
            <div class="flex flex-wrap gap-1.5 p-3 bg-slate-50 rounded-xl border border-slate-200 min-h-16">
              <span
                v-for="p in usuarioActual?.permisos"
                :key="p"
                class="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono bg-slate-200 text-slate-700"
              >
                {{ p }}
              </span>
              <span v-if="!usuarioActual?.permisos?.length" class="text-xs text-slate-400">
                Ningún permiso específico listado.
              </span>
            </div>
          </div>
        </div>

        <!-- Tab 2: Cambiar Contraseña -->
        <div v-if="tabActiva === 'password'" class="max-w-md space-y-4">
          <Message v-if="msgPassExito" severity="success" :closable="false" class="text-xs">
            {{ msgPassExito }}
          </Message>
          <Message v-if="msgPassError" severity="error" :closable="false" class="text-xs">
            {{ msgPassError }}
          </Message>

          <div>
            <label class="mb-1 block text-xs font-medium text-slate-700">Contraseña Actual</label>
            <Password v-model="passActual" toggleMask class="w-full" inputClass="w-full text-sm" />
          </div>

          <div>
            <label class="mb-1 block text-xs font-medium text-slate-700">Nueva Contraseña</label>
            <Password v-model="passNueva" toggleMask class="w-full" inputClass="w-full text-sm" />
          </div>

          <div>
            <label class="mb-1 block text-xs font-medium text-slate-700">Confirmar Nueva Contraseña</label>
            <Password
              v-model="passConfirmar"
              :feedback="false"
              toggleMask
              class="w-full"
              inputClass="w-full text-sm"
            />
          </div>

          <Button
            label="Guardar Nueva Contraseña"
            icon="pi pi-save"
            :loading="cargandoPass"
            class="!bg-emerald-600 hover:!bg-emerald-700 !border-none !text-sm"
            @click="handleCambiarPassword"
          />
        </div>

        <!-- Tab 3: Verificación de Correo -->
        <div v-if="tabActiva === 'email'" class="max-w-lg space-y-4">
          <p class="text-sm text-slate-600">
            Mantener tu correo verificado garantiza la seguridad de tu cuenta y la recepción de alertas críticas de inventario.
          </p>

          <Message v-if="msgEmailVerif" severity="info" :closable="false" class="text-xs">
            {{ msgEmailVerif }}
          </Message>

          <div class="flex items-center gap-3">
            <Button
              label="Enviar Enlace de Verificación"
              icon="pi pi-envelope"
              :loading="cargandoEmailVerif"
              severity="secondary"
              class="!text-xs"
              @click="solicitarVerificacionCorreo"
            />
          </div>

          <div class="border-t border-slate-200 pt-4 space-y-3">
            <label class="block text-xs font-medium text-slate-700">¿Tienes un código/token de confirmación?</label>
            <div class="flex gap-2">
              <InputText v-model="tokenVerifInput" placeholder="Pega el token aquí" class="flex-1 text-sm" />
              <Button
                label="Confirmar Token"
                icon="pi pi-check-circle"
                :loading="cargandoConfirmVerif"
                class="!bg-emerald-600 !border-none !text-xs"
                @click="confirmarVerificacionCorreo"
              />
            </div>
          </div>
        </div>

        <!-- Tab 4: Gestión de Sesiones Activas -->
        <div v-if="tabActiva === 'sesiones'" class="space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-semibold text-slate-900">Sesiones Dispositivos Activos</h3>
              <p class="text-xs text-slate-500">Administra las sesiones abiertas en tus navegadores y dispositivos</p>
            </div>
            <Button
              label="Cerrar Todas Las Demás Sesiones"
              icon="pi pi-sign-out"
              severity="warn"
              outlined
              class="!text-xs"
              @click="cerrarTodasLasSesiones"
            />
          </div>

          <Message v-if="msgSesion" severity="info" :closable="false" class="text-xs">
            {{ msgSesion }}
          </Message>

          <DataTable :value="sesiones" :loading="cargandoSesiones" responsiveLayout="scroll" class="p-datatable-sm">
            <Column field="dispositivo" header="Dispositivo / User Agent">
              <template #body="{ data }">
                <div class="flex items-center gap-2">
                  <i class="pi pi-desktop text-slate-500" />
                  <div>
                    <p class="text-xs font-semibold text-slate-800">{{ data.dispositivo || data.userAgent || 'Navegador Web' }}</p>
                    <p class="text-[11px] text-slate-400 font-mono">IP: {{ data.ipAddress || 'Desconocida' }}</p>
                  </div>
                </div>
              </template>
            </Column>
            <Column field="creadoEn" header="Inicio de Sesión">
              <template #body="{ data }">
                <span class="text-xs text-slate-600">{{ new Date(data.creadoEn).toLocaleString() }}</span>
              </template>
            </Column>
            <Column field="esActual" header="Estado">
              <template #body="{ data }">
                <Tag
                  :value="data.esActual ? 'Sesión Actual' : 'Activa'"
                  :severity="data.esActual ? 'success' : 'info'"
                  class="!text-xs"
                />
              </template>
            </Column>
            <Column header="Acciones">
              <template #body="{ data }">
                <Button
                  v-if="!data.esActual"
                  icon="pi pi-trash"
                  severity="danger"
                  text
                  rounded
                  aria-label="Revocar"
                  class="!p-1"
                  @click="revocarSesion(data.id)"
                />
              </template>
            </Column>
          </DataTable>
        </div>
      </div>
    </div>
  </div>
</template>
