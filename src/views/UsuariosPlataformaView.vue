<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import Message from 'primevue/message'
import Checkbox from 'primevue/checkbox'
import Select from 'primevue/select'
import { platformUserService } from '@/services/platformUserService'
import { useAuthStore } from '@/store/useAuthStore'
import type { PlatformUserListItemDto, PlatformUserRoleDto } from '@/types'

const authStore = useAuthStore()
const usuarios = ref<PlatformUserListItemDto[]>([])
const rolesDisponibles = ref<PlatformUserRoleDto[]>([])
const cargando = ref(false)
const searchTerm = ref('')
const estadoFiltro = ref<number | null>(null)
const msgError = ref('')
const msgExito = ref('')

const opcionesEstado = [
  { label: 'Todos los Estados', value: null },
  { label: 'Activo', value: 2 },
  { label: 'Pendiente', value: 1 },
  { label: 'Bloqueado', value: 3 },
  { label: 'Inactivo', value: 4 },
]

// Dialog Crear / Editar
const mostrarDialogUser = ref(false)
const esEdicion = ref(false)
const targetUserId = ref<string | null>(null)
const nombreUsuario = ref('')
const nombre = ref('')
const apellido = ref('')
const correo = ref('')
const passwordTemporal = ref('')
const selectedRoleIds = ref<string[]>([])
const cargandoGuardar = ref(false)

// Dialog Asignar Roles
const mostrarDialogRoles = ref(false)
const userRolesTarget = ref<PlatformUserListItemDto | null>(null)
const roleIdsToAssign = ref<string[]>([])

onMounted(() => {
  cargarDatos()
})

async function cargarDatos() {
  cargando.value = true
  msgError.value = ''
  try {
    const [resUsers, resRoles] = await Promise.all([
      platformUserService.getPaged({
        search: searchTerm.value.trim() || undefined,
        estado: estadoFiltro.value ?? undefined,
      }),
      platformUserService.getRoles().catch(() => [
        { id: '22222222-0000-0000-0000-000000000001', codigo: 'SUPERADMIN_PLATAFORMA', nombre: 'SuperAdmin Plataforma', descripcion: 'Acceso total', esSistema: true },
        { id: '22222222-0000-0000-0000-000000000002', codigo: 'AUDITOR_PLATAFORMA', nombre: 'Auditor Plataforma', descripcion: 'Acceso lectura', esSistema: true },
      ]),
    ])
    usuarios.value = resUsers.items || []
    rolesDisponibles.value = resRoles
  } catch (err: any) {
    msgError.value =
      err.response?.data?.detail || err.response?.data?.message || 'Error al cargar usuarios de plataforma.'
  } finally {
    cargando.value = false
  }
}

function resetearBusqueda() {
  searchTerm.value = ''
  estadoFiltro.value = null
  cargarDatos()
}

function obtenerEstadoLabel(estado: number | string): string {
  if (estado === 2 || estado === 'Activo' || estado === '2') return 'Activo'
  if (estado === 1 || estado === 'Pendiente' || estado === '1') return 'Pendiente'
  if (estado === 3 || estado === 'Bloqueado' || estado === '3') return 'Bloqueado'
  if (estado === 4 || estado === 'Inactivo' || estado === '4') return 'Inactivo'
  return 'Activo'
}

function obtenerEstadoSeverity(estado: number | string): 'success' | 'warn' | 'danger' | 'secondary' | 'info' {
  if (estado === 2 || estado === 'Activo' || estado === '2') return 'success'
  if (estado === 1 || estado === 'Pendiente' || estado === '1') return 'warn'
  if (estado === 3 || estado === 'Bloqueado' || estado === '3') return 'danger'
  if (estado === 4 || estado === 'Inactivo' || estado === '4') return 'secondary'
  return 'info'
}

function abrirNuevoUsuario() {
  esEdicion.value = false
  targetUserId.value = null
  nombreUsuario.value = ''
  nombre.value = ''
  apellido.value = ''
  correo.value = ''
  passwordTemporal.value = ''
  selectedRoleIds.value = rolesDisponibles.value[0] ? [rolesDisponibles.value[0].id] : []
  mostrarDialogUser.value = true
}

async function abrirEditarUsuario(u: PlatformUserListItemDto) {
  esEdicion.value = true
  targetUserId.value = u.id
  nombreUsuario.value = u.nombreUsuario
  const partes = (u.nombreCompleto || '').split(' ')
  nombre.value = partes[0] || ''
  apellido.value = partes.slice(1).join(' ') || ''
  correo.value = u.correo
  passwordTemporal.value = ''
  mostrarDialogUser.value = true
}

async function guardarUsuario() {
  if (!nombre.value.trim() || !apellido.value.trim() || !correo.value.trim() || (!esEdicion.value && (!nombreUsuario.value.trim() || !passwordTemporal.value))) {
    msgError.value = 'Completa todos los campos obligatorios.'
    return
  }
  if (!esEdicion.value && selectedRoleIds.value.length === 0) {
    msgError.value = 'Debe seleccionar al menos un rol para el nuevo usuario.'
    return
  }

  cargandoGuardar.value = true
  msgError.value = ''

  try {
    if (esEdicion.value && targetUserId.value) {
      await platformUserService.update(targetUserId.value, {
        nombreUsuario: nombreUsuario.value.trim(),
        nombre: nombre.value.trim(),
        apellido: apellido.value.trim(),
        correo: correo.value.trim(),
      })
      msgExito.value = 'Usuario actualizado correctamente.'
    } else {
      await platformUserService.create({
        nombreUsuario: nombreUsuario.value.trim(),
        nombre: nombre.value.trim(),
        apellido: apellido.value.trim(),
        correo: correo.value.trim(),
        passwordTemporal: passwordTemporal.value,
        rolIds: selectedRoleIds.value,
        activarInmediatamente: true,
      })
      msgExito.value = 'Usuario de plataforma creado con éxito.'
    }
    mostrarDialogUser.value = false
    cargarDatos()
  } catch (err: any) {
    msgError.value =
      err.response?.data?.detail || err.response?.data?.title || err.response?.data?.message || 'Error al guardar usuario.'
  } finally {
    cargandoGuardar.value = false
  }
}

function abrirDialogRoles(u: PlatformUserListItemDto) {
  userRolesTarget.value = u
  roleIdsToAssign.value = rolesDisponibles.value
    .filter((r) => u.roles?.includes(r.nombre) || u.roles?.includes(r.codigo))
    .map((r) => r.id)
  mostrarDialogRoles.value = true
}

async function guardarRoles() {
  if (!userRolesTarget.value) return
  if (roleIdsToAssign.value.length === 0) {
    msgError.value = 'Debe seleccionar al menos un rol de plataforma.'
    return
  }
  cargando.value = true
  msgError.value = ''
  msgExito.value = ''
  const esUsuarioActual = userRolesTarget.value.id === authStore.user.value?.usuarioId

  try {
    await platformUserService.assignRoles(userRolesTarget.value.id, {
      rolIds: roleIdsToAssign.value,
    })

    if (esUsuarioActual) {
      msgExito.value = 'Has modificado tus propios roles. La API revocó la sesión por seguridad. Redirigiendo a inicio de sesión...'
      setTimeout(() => {
        authStore.logout()
      }, 1800)
    } else {
      msgExito.value = 'Roles actualizados correctamente.'
      mostrarDialogRoles.value = false
      cargarDatos()
    }
  } catch (err: any) {
    if (esUsuarioActual) {
      msgExito.value = 'Roles de tu cuenta actualizados. Redirigiendo para iniciar sesión con tus nuevos permisos...'
      setTimeout(() => {
        authStore.logout()
      }, 1800)
    } else {
      msgError.value =
        err.response?.data?.detail || err.response?.data?.title || err.response?.data?.message || 'Error al asignar roles.'
    }
  } finally {
    cargando.value = false
  }
}

async function forzarCambioPassword(u: PlatformUserListItemDto) {
  cargando.value = true
  msgError.value = ''
  msgExito.value = ''
  try {
    await platformUserService.forcePasswordChange(u.id)
    msgExito.value = `Se exigirá cambio de contraseña obligatorio a @${u.nombreUsuario} en su próximo acceso.`
    u.debeCambiarPassword = true
  } catch (err: any) {
    msgError.value = err.response?.data?.detail || 'Error al solicitar cambio obligatorio de contraseña.'
  } finally {
    cargando.value = false
  }
}

async function revocarSesionesUsuario(u: PlatformUserListItemDto) {
  cargando.value = true
  msgError.value = ''
  msgExito.value = ''
  try {
    await platformUserService.revokeSessions(u.id)
    msgExito.value = `Sesiones revocadas exitosamente para @${u.nombreUsuario}.`
  } catch (err: any) {
    msgError.value = err.response?.data?.detail || 'Error al revocar sesiones.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-bold text-slate-900 sm:text-2xl">Usuarios de Plataforma</h1>
        <p class="mt-1 text-xs text-slate-500">
          Administración global de operadores del SaaS (Creación, Asignación de Roles, Revocación de Sesiones)
        </p>
      </div>

      <Button
        label="Nuevo Usuario"
        icon="pi pi-user-plus"
        class="!bg-emerald-600 hover:!bg-emerald-700 !border-none !text-xs !font-semibold !rounded-xl !px-4 !py-2.5 shadow-sm"
        @click="abrirNuevoUsuario"
      />
    </div>

    <!-- Feedback Alerts -->
    <Message v-if="msgError" severity="error" class="text-xs" :closable="true" @close="msgError = ''">
      {{ msgError }}
    </Message>
    <Message v-if="msgExito" severity="success" class="text-xs" :closable="true" @close="msgExito = ''">
      {{ msgExito }}
    </Message>

    <!-- Barra de Búsqueda y Filtros Optimizada -->
    <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <!-- Input de Búsqueda con Icono -->
        <div class="relative flex-1 max-w-lg">
          <i class="pi pi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm z-10" />
          <InputText
            v-model="searchTerm"
            placeholder="Buscar por usuario, nombre o correo..."
            class="w-full !pl-9 !pr-8 text-sm !rounded-xl !border-slate-200 focus:!border-emerald-500"
            @keyup.enter="cargarDatos"
          />
          <button
            v-if="searchTerm"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
            title="Limpiar texto"
            @click="searchTerm = ''; cargarDatos()"
          >
            <i class="pi pi-times-circle" />
          </button>
        </div>

        <!-- Filtro por Estado -->
        <div class="w-full sm:w-48">
          <Select
            v-model="estadoFiltro"
            :options="opcionesEstado"
            optionLabel="label"
            optionValue="value"
            placeholder="Filtrar Estado"
            class="w-full text-xs !rounded-xl"
            @change="cargarDatos"
          />
        </div>

        <!-- Botones de Acción -->
        <div class="flex items-center gap-2">
          <Button
            label="Buscar"
            icon="pi pi-filter"
            class="!bg-slate-900 hover:!bg-slate-800 !border-none !text-xs !font-semibold !rounded-xl !px-4 !py-2"
            @click="cargarDatos"
          />
          <Button
            v-if="searchTerm || estadoFiltro !== null"
            icon="pi pi-refresh"
            severity="secondary"
            text
            rounded
            class="!p-2 text-slate-500 hover:text-slate-800"
            title="Resetear filtros"
            @click="resetearBusqueda"
          />
        </div>
      </div>
    </div>

    <!-- Tabla Principal de Usuarios -->
    <div class="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm overflow-hidden">
      <DataTable :value="usuarios" :loading="cargando" responsiveLayout="scroll" class="p-datatable-sm">
        <Column field="nombreCompleto" header="Usuario / Correo">
          <template #body="{ data }">
            <div>
              <div class="flex items-center gap-2">
                <p class="text-xs font-bold text-slate-900">{{ data.nombreCompleto || `${data.nombre} ${data.apellido}` }}</p>
                <Tag v-if="data.debeCambiarPassword" value="Clave Requerida" severity="warn" class="!text-[10px] !py-0" />
              </div>
              <p class="text-[11px] text-slate-500 font-mono">@{{ data.nombreUsuario }} &bull; {{ data.correo }}</p>
            </div>
          </template>
        </Column>

        <Column field="roles" header="Roles Asignados">
          <template #body="{ data }">
            <div class="flex flex-wrap gap-1">
              <Tag v-for="r in data.roles" :key="r" :value="r" severity="info" class="!text-xs" />
            </div>
          </template>
        </Column>

        <Column field="estado" header="Estado">
          <template #body="{ data }">
            <Tag
              :value="obtenerEstadoLabel(data.estado)"
              :severity="obtenerEstadoSeverity(data.estado)"
              class="!text-xs !font-semibold"
            />
          </template>
        </Column>

        <Column header="Acciones" class="text-right">
          <template #body="{ data }">
            <div class="flex items-center gap-1">
              <Button
                icon="pi pi-pencil"
                severity="secondary"
                text
                rounded
                aria-label="Editar"
                class="!p-1.5 hover:!bg-slate-100"
                title="Editar usuario"
                @click="abrirEditarUsuario(data)"
              />
              <Button
                icon="pi pi-shield"
                severity="info"
                text
                rounded
                aria-label="Roles"
                class="!p-1.5 hover:!bg-blue-50"
                title="Gestionar roles"
                @click="abrirDialogRoles(data)"
              />
              <Button
                icon="pi pi-key"
                severity="warn"
                text
                rounded
                aria-label="Forzar Clave"
                class="!p-1.5 hover:!bg-amber-50"
                title="Exigir cambio obligatorio de contraseña"
                @click="forzarCambioPassword(data)"
              />
              <Button
                icon="pi pi-power-off"
                severity="danger"
                text
                rounded
                aria-label="Revocar Sesiones"
                class="!p-1.5 hover:!bg-rose-50 text-rose-500"
                title="Revocar todas las sesiones"
                @click="revocarSesionesUsuario(data)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Dialog Crear / Editar -->
    <Dialog
      v-model:visible="mostrarDialogUser"
      :header="esEdicion ? 'Editar Usuario' : 'Nuevo Usuario Plataforma'"
      modal
      class="w-full max-w-md"
    >
      <div class="space-y-4 py-2">
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Nombre de Usuario *</label>
          <InputText v-model="nombreUsuario" placeholder="ej. admin_central" class="w-full text-sm" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Nombre *</label>
            <InputText v-model="nombre" placeholder="ej. Juan" class="w-full text-sm" />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Apellido *</label>
            <InputText v-model="apellido" placeholder="ej. Pérez" class="w-full text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Correo Electrónico *</label>
          <InputText v-model="correo" type="email" placeholder="ej. juan@stocksense.com" class="w-full text-sm" />
        </div>
        <div v-if="!esEdicion">
          <label class="block text-xs font-medium text-slate-700 mb-1">Contraseña Temporal *</label>
          <Password v-model="passwordTemporal" toggleMask class="w-full" inputClass="w-full text-sm" />
        </div>
        <div v-if="!esEdicion">
          <label class="block text-xs font-medium text-slate-700 mb-1">Roles de Plataforma *</label>
          <div class="space-y-2 border border-slate-200 rounded-xl p-3 bg-slate-50 max-h-40 overflow-y-auto">
            <div v-for="r in rolesDisponibles" :key="r.id" class="flex items-center gap-3">
              <Checkbox v-model="selectedRoleIds" :value="r.id" :inputId="'new-role-' + r.id" />
              <label :for="'new-role-' + r.id" class="text-xs font-medium text-slate-800 cursor-pointer">
                {{ r.nombre }}
              </label>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text class="!text-xs" @click="mostrarDialogUser = false" />
        <Button
          :label="esEdicion ? 'Actualizar' : 'Crear Usuario'"
          icon="pi pi-check"
          :loading="cargandoGuardar"
          class="!bg-emerald-600 !border-none !text-xs"
          @click="guardarUsuario"
        />
      </template>
    </Dialog>

    <!-- Dialog Asignar Roles -->
    <Dialog v-model:visible="mostrarDialogRoles" header="Asignar Roles de Plataforma" modal class="w-full max-w-md">
      <div class="py-2 space-y-3">
        <p class="text-xs text-slate-600">
          Selecciona los roles para <strong>{{ userRolesTarget?.nombreCompleto }}</strong>:
        </p>
        <div class="space-y-2 border border-slate-200 rounded-xl p-3 bg-slate-50">
          <div v-for="r in rolesDisponibles" :key="r.id" class="flex items-center gap-3">
            <Checkbox v-model="roleIdsToAssign" :value="r.id" :inputId="'role-' + r.id" />
            <label :for="'role-' + r.id" class="text-xs font-medium text-slate-800 cursor-pointer">
              {{ r.nombre }} <span v-if="r.descripcion" class="text-slate-400 font-normal">({{ r.descripcion }})</span>
            </label>
          </div>
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text class="!text-xs" @click="mostrarDialogRoles = false" />
        <Button label="Guardar Roles" icon="pi pi-check" class="!bg-emerald-600 !border-none !text-xs" @click="guardarRoles" />
      </template>
    </Dialog>
  </div>
</template>
