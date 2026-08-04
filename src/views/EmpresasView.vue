<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import Message from 'primevue/message'
import Select from 'primevue/select'
import { companyService } from '@/services/companyService'
import type { CompanyListItemDto, BusinessTypeDto } from '@/types'

const empresas = ref<CompanyListItemDto[]>([])
const tiposNegocio = ref<BusinessTypeDto[]>([])
const cargando = ref(false)
const searchTerm = ref('')
const msgError = ref('')
const msgExito = ref('')

// Form Dialog (Crear / Editar)
const mostrarDialogForm = ref(false)
const esEdicion = ref(false)
const empresaIdEdit = ref<string | null>(null)
const nombreComercial = ref('')
const nombreLegal = ref('')
const rnc = ref('')
const tipoNegocioId = ref<string>('')
const telefono = ref('')
const correoContacto = ref('')
const direccion = ref('')
const cargandoGuardar = ref(false)

// Form Dialog (Cambiar Estado)
const mostrarDialogEstado = ref(false)
const empresaEstadoTarget = ref<CompanyListItemDto | null>(null)
const nuevoEstadoActivo = ref(false)

onMounted(() => {
  cargarDatos()
  cargarTiposNegocio()
})

async function cargarDatos() {
  cargando.value = true
  msgError.value = ''
  try {
    const res = await companyService.getPaged({ search: searchTerm.value.trim() || undefined })
    empresas.value = res.items || []
  } catch (err: any) {
    msgError.value = err.response?.data?.detail || err.response?.data?.message || 'Error al cargar empresas.'
  } finally {
    cargando.value = false
  }
}

async function cargarTiposNegocio() {
  try {
    tiposNegocio.value = await companyService.getBusinessTypes()
  } catch (err: any) {
    tiposNegocio.value = [
      { id: '1', codigo: 'MINIMARKET', nombre: 'Minimarket' },
      { id: '2', codigo: 'SUPERMERCADO', nombre: 'Supermercado' },
      { id: '3', codigo: 'FARMACIA', nombre: 'Farmacia' },
    ]
  }
}

function esEmpresaActiva(emp: CompanyListItemDto): boolean {
  return emp.estado === 2
}

function obtenerEstadoLabel(estado: number | string): string {
  if (estado === 2 || estado === '2') return 'Activa'
  if (estado === 1 || estado === '1') return 'Pendiente'
  if (estado === 3 || estado === '3') return 'Suspendida'
  if (estado === 4 || estado === '4') return 'Inactiva'
  return 'Activa'
}

function obtenerEstadoSeverity(estado: number | string): 'success' | 'warn' | 'danger' | 'secondary' | 'info' {
  if (estado === 2 || estado === '2') return 'success'
  if (estado === 1 || estado === '1') return 'warn'
  if (estado === 3 || estado === '3') return 'danger'
  if (estado === 4 || estado === '4') return 'secondary'
  return 'info'
}

function abrirNuevaEmpresa() {
  esEdicion.value = false
  empresaIdEdit.value = null
  nombreComercial.value = ''
  nombreLegal.value = ''
  rnc.value = ''
  tipoNegocioId.value = tiposNegocio.value[0]?.id || ''
  telefono.value = ''
  correoContacto.value = ''
  direccion.value = ''
  mostrarDialogForm.value = true
}

async function abrirEditarEmpresa(emp: CompanyListItemDto) {
  esEdicion.value = true
  empresaIdEdit.value = emp.id
  cargandoGuardar.value = true
  mostrarDialogForm.value = true

  try {
    const det = await companyService.getById(emp.id)
    nombreLegal.value = det.razonSocial || ''
    nombreComercial.value = det.nombreComercial
    rnc.value = det.rnc || ''
    tipoNegocioId.value = det.tipoNegocioId
    telefono.value = det.telefono || ''
    correoContacto.value = det.correo || ''
    direccion.value = det.municipio || ''
  } catch (err: any) {
    nombreLegal.value = emp.razonSocial || ''
    nombreComercial.value = emp.nombreComercial
    rnc.value = emp.rnc || ''
  } finally {
    cargandoGuardar.value = false
  }
}

async function guardarEmpresa() {
  if (!nombreLegal.value || !nombreComercial.value || !rnc.value || !tipoNegocioId.value) {
    msgError.value = 'Completa los campos obligatorios (*).'
    return
  }

  cargandoGuardar.value = true
  msgError.value = ''
  msgExito.value = ''

  try {
    if (esEdicion.value && empresaIdEdit.value) {
      await companyService.update(empresaIdEdit.value, {
        nombreComercial: nombreComercial.value,
        correo: correoContacto.value || 'empresa@stocksense.com',
        tipoNegocioId: tipoNegocioId.value,
        razonSocial: nombreLegal.value,
        rnc: rnc.value,
        telefono: telefono.value,
        pais: 'República Dominicana',
        provincia: 'Distrito Nacional',
        municipio: direccion.value || 'Santo Domingo',
        moneda: 'DOP',
        zonaHoraria: 'America/Santo_Domingo'
      })
      msgExito.value = 'Empresa actualizada exitosamente.'
    } else {
      await companyService.create({
        nombreComercial: nombreComercial.value,
        correo: correoContacto.value || 'empresa@stocksense.com',
        tipoNegocioId: tipoNegocioId.value,
        razonSocial: nombreLegal.value,
        rnc: rnc.value,
        telefono: telefono.value,
        pais: 'República Dominicana',
        provincia: 'Distrito Nacional',
        municipio: direccion.value || 'Santo Domingo',
        moneda: 'DOP',
        zonaHoraria: 'America/Santo_Domingo'
      })
      msgExito.value = 'Empresa creada exitosamente.'
    }
    mostrarDialogForm.value = false
    cargarDatos()
  } catch (err: any) {
    msgError.value = err.response?.data?.detail || err.response?.data?.message || 'Error al guardar empresa.'
  } finally {
    cargandoGuardar.value = false
  }
}

function abrirCambiarEstado(emp: CompanyListItemDto) {
  empresaEstadoTarget.value = emp
  nuevoEstadoActivo.value = !esEmpresaActiva(emp)
  mostrarDialogEstado.value = true
}

async function confirmarCambioEstado() {
  if (!empresaEstadoTarget.value) return
  cargando.value = true
  msgError.value = ''
  msgExito.value = ''
  try {
    const estadoEnum = nuevoEstadoActivo.value ? 2 : 3 // 2 = Activa, 3 = Suspendida
    await companyService.changeStatus(empresaEstadoTarget.value.id, {
      estado: estadoEnum,
    })
    msgExito.value = 'Estado de empresa actualizado exitosamente.'
    mostrarDialogEstado.value = false
    cargarDatos()
  } catch (err: any) {
    msgError.value = err.response?.data?.detail || err.response?.data?.title || err.response?.data?.message || 'Error al cambiar estado de empresa.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Gestión de Empresas (Plataforma)</h1>
        <p class="text-xs text-slate-500">Administra los negocios registrados en StockSense SaaS</p>
      </div>
      <Button
        label="Registrar Nueva Empresa"
        icon="pi pi-plus"
        title="Registrar una nueva empresa o comercio en la plataforma SaaS"
        class="!bg-emerald-600 hover:!bg-emerald-700 !border-none !text-xs !font-semibold !py-2.5"
        @click="abrirNuevaEmpresa"
      />
    </div>

    <Message v-if="msgError" severity="error" :closable="true" class="text-xs" @close="msgError = ''">
      {{ msgError }}
    </Message>

    <Message v-if="msgExito" severity="success" :closable="true" class="text-xs" @close="msgExito = ''">
      {{ msgExito }}
    </Message>

    <!-- Card Tabla -->
    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <!-- Toolbar Filtros -->
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <div class="p-inputgroup flex-1">
          <span class="p-inputgroup-addon bg-slate-100 border-slate-300">
            <i class="pi pi-search text-slate-400" />
          </span>
          <InputText
            v-model="searchTerm"
            placeholder="Buscar por Nombre Legal, Comercial o RNC..."
            class="text-sm"
            @keyup.enter="cargarDatos"
          />
        </div>
        <Button label="Buscar" icon="pi pi-filter" severity="secondary" title="Ejecutar búsqueda y aplicar filtro de empresas" class="!text-xs" @click="cargarDatos" />
      </div>

      <DataTable :value="empresas" :loading="cargando" responsiveLayout="scroll" class="p-datatable-sm">
        <Column field="nombreComercial" header="Nombre Comercial">
          <template #body="{ data }">
            <div>
              <p class="text-xs font-semibold text-slate-900">{{ data.nombreComercial }}</p>
              <p class="text-[11px] text-slate-500 font-mono">{{ data.nombreLegal || data.razonSocial }}</p>
            </div>
          </template>
        </Column>

        <Column field="rnc" header="RNC">
          <template #body="{ data }">
            <span class="text-xs font-mono text-slate-700">{{ data.rnc || 'N/A' }}</span>
          </template>
        </Column>

        <Column field="tipoNegocio" header="Tipo de Negocio">
          <template #body="{ data }">
            <Tag :value="data.tipoNegocioNombre || data.tipoNegocio || 'Comercial'" severity="info" class="!text-xs" />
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

        <Column header="Acciones">
          <template #body="{ data }">
            <div class="flex items-center gap-1">
              <Button
                icon="pi pi-pencil"
                severity="secondary"
                text
                rounded
                aria-label="Editar"
                title="Editar información comercial y fiscal de esta empresa"
                class="!p-1.5"
                @click="abrirEditarEmpresa(data)"
              />
              <Button
                :icon="esEmpresaActiva(data) ? 'pi pi-ban' : 'pi pi-check-circle'"
                :severity="esEmpresaActiva(data) ? 'danger' : 'success'"
                text
                rounded
                aria-label="Cambiar Estado"
                :title="esEmpresaActiva(data) ? 'Suspender acceso a esta empresa' : 'Activar acceso a esta empresa'"
                class="!p-1.5"
                @click="abrirCambiarEstado(data)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Dialog Crear / Editar Empresa -->
    <Dialog
      v-model:visible="mostrarDialogForm"
      :header="esEdicion ? 'Editar Empresa' : 'Registrar Nueva Empresa'"
      modal
      class="w-full max-w-lg"
    >
      <div class="space-y-4 py-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Nombre Comercial *</label>
            <InputText v-model="nombreComercial" placeholder="ej. Minimarket San José" class="w-full text-sm" />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Nombre Legal *</label>
            <InputText v-model="nombreLegal" placeholder="ej. San José SRL" class="w-full text-sm" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">RNC *</label>
            <InputText v-model="rnc" placeholder="ej. 130123456" class="w-full text-sm font-mono" />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Tipo de Negocio *</label>
            <Select
              v-model="tipoNegocioId"
              :options="tiposNegocio"
              optionLabel="nombre"
              optionValue="id"
              placeholder="Seleccionar..."
              class="w-full text-sm"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Teléfono</label>
            <InputText v-model="telefono" placeholder="ej. 809-555-0199" class="w-full text-sm" />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Correo Contacto</label>
            <InputText v-model="correoContacto" type="email" placeholder="ej. contacto@sanjose.com" class="w-full text-sm" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Dirección</label>
          <InputText v-model="direccion" placeholder="ej. Av. Winston Churchill #45, Santo Domingo" class="w-full text-sm" />
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text class="!text-xs" @click="mostrarDialogForm = false" />
        <Button
          :label="esEdicion ? 'Actualizar' : 'Guardar Empresa'"
          icon="pi pi-check"
          :loading="cargandoGuardar"
          class="!bg-emerald-600 !border-none !text-xs"
          @click="guardarEmpresa"
        />
      </template>
    </Dialog>

    <!-- Dialog Confirmar Cambiar Estado -->
    <Dialog v-model:visible="mostrarDialogEstado" header="Cambiar Estado de Empresa" modal class="w-full max-w-sm">
      <div class="py-2 space-y-3">
        <p class="text-xs text-slate-600">
          ¿Deseas cambiar el estado de la empresa
          <strong>{{ empresaEstadoTarget?.nombreComercial }}</strong> a
          <span :class="nuevoEstadoActivo ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'">
            {{ nuevoEstadoActivo ? 'ACTIVA (Acceso Permitido)' : 'SUSPENDIDA (Acceso Denegado)' }}
          </span>?
        </p>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text class="!text-xs" @click="mostrarDialogEstado = false" />
        <Button
          :label="nuevoEstadoActivo ? 'Activar Empresa' : 'Suspender Empresa'"
          :severity="nuevoEstadoActivo ? 'success' : 'danger'"
          icon="pi pi-check"
          class="!text-xs"
          @click="confirmarCambioEstado"
        />
      </template>
    </Dialog>
  </div>
</template>
