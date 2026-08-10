<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { transferService } from '@/services/transferService'
import { warehouseService } from '@/services/warehouseService'
import { productService } from '@/services/productService'
import { useToast } from 'primevue/usetoast'
import type { 
  CompanyInventoryTransferListItemDto,
  CompanyInventoryTransferDetailDto,
  CreateCompanyInventoryTransferRequestDto,
  CompanyWarehouseListItemDto,
  CompanyProductListItemDto
} from '@/types'

import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import Calendar from 'primevue/calendar'
import Tag from 'primevue/tag'

const toast = useToast()

const transfers = ref<CompanyInventoryTransferListItemDto[]>([])
const warehouses = ref<CompanyWarehouseListItemDto[]>([])
const products = ref<CompanyProductListItemDto[]>([])

const loading = ref(false)
const loadingDetail = ref(false)
const saving = ref(false)

const filters = ref({
  search: '',
  estado: null as number | null,
  almacenOrigenId: null as string | null,
  almacenDestinoId: null as string | null,
  fechaDesdeUtc: null as Date | null,
  fechaHastaUtc: null as Date | null
})
const totalRecords = ref(0)
const page = ref(1)

const statuses = [
  { label: 'Borrador', value: 1 },
  { label: 'Confirmada', value: 2 },
  { label: 'Cancelada', value: 3 }
]

const showCreateDialog = ref(false)
const showDetailDialog = ref(false)
const selectedTransfer = ref<CompanyInventoryTransferDetailDto | null>(null)

const createForm = ref<CreateCompanyInventoryTransferRequestDto>({
  almacenOrigenId: '',
  almacenDestinoId: '',
  numeroTransferencia: '',
  fechaTransferenciaUtc: new Date().toISOString(),
  motivo: '',
  observacion: '',
  detalles: []
})
const tempDate = ref(new Date())

const loadWarehouses = async () => {
  try {
    const res = await warehouseService.getPaged({ pageSize: 100 })
    warehouses.value = res.items
  } catch (error) {
    console.error(error)
  }
}

const loadProducts = async () => {
  try {
    const res = await productService.getPaged({ pageSize: 100 })
    products.value = res.items
  } catch (error) {
    console.error(error)
  }
}

const loadTransfers = async () => {
  loading.value = true
  try {
    const res = await transferService.getPaged({
      page: page.value,
      pageSize: 10,
      search: filters.value.search || undefined,
      estado: filters.value.estado || undefined,
      almacenOrigenId: filters.value.almacenOrigenId || undefined,
      almacenDestinoId: filters.value.almacenDestinoId || undefined,
      fechaDesdeUtc: filters.value.fechaDesdeUtc ? filters.value.fechaDesdeUtc.toISOString() : undefined,
      fechaHastaUtc: filters.value.fechaHastaUtc ? filters.value.fechaHastaUtc.toISOString() : undefined
    })
    transfers.value = res.items
    totalRecords.value = res.totalItems
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las transferencias', life: 3000 })
  } finally {
    loading.value = false
  }
}

const onPage = (event: any) => {
  page.value = event.page + 1
  loadTransfers()
}

const openCreateDialog = () => {
  createForm.value = {
    almacenOrigenId: '',
    almacenDestinoId: '',
    numeroTransferencia: `TRF-${Date.now().toString().slice(-6)}`,
    fechaTransferenciaUtc: new Date().toISOString(),
    motivo: '',
    observacion: '',
    detalles: []
  }
  tempDate.value = new Date()
  addLineItem()
  showCreateDialog.value = true
}

const addLineItem = () => {
  createForm.value.detalles.push({
    productoId: '',
    cantidad: 1
  })
}

const removeLineItem = (index: number) => {
  createForm.value.detalles.splice(index, 1)
}

const saveTransfer = async () => {
  if (!createForm.value.almacenOrigenId || !createForm.value.almacenDestinoId || !createForm.value.motivo || createForm.value.detalles.length === 0) {
    toast.add({ severity: 'warn', summary: 'Advertencia', detail: 'Complete los campos obligatorios y agregue al menos un producto', life: 3000 })
    return
  }
  
  if (createForm.value.almacenOrigenId === createForm.value.almacenDestinoId) {
    toast.add({ severity: 'warn', summary: 'Advertencia', detail: 'El almacén de destino debe ser diferente al de origen', life: 3000 })
    return
  }

  saving.value = true
  try {
    createForm.value.fechaTransferenciaUtc = tempDate.value.toISOString()
    await transferService.create(createForm.value)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Transferencia creada correctamente', life: 3000 })
    showCreateDialog.value = false
    loadTransfers()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Hubo un error al crear la transferencia', life: 3000 })
  } finally {
    saving.value = false
  }
}

const viewDetails = async (id: string) => {
  loadingDetail.value = true
  showDetailDialog.value = true
  try {
    selectedTransfer.value = await transferService.getById(id)
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el detalle de la transferencia', life: 3000 })
    showDetailDialog.value = false
  } finally {
    loadingDetail.value = false
  }
}

const confirmTransfer = async () => {
  if (!selectedTransfer.value) return
  try {
    await transferService.confirm(selectedTransfer.value.id, { 
      rowVersion: selectedTransfer.value.rowVersion,
      existenciasOrigen: [] // Fallback
    })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Transferencia confirmada', life: 3000 })
    viewDetails(selectedTransfer.value.id)
    loadTransfers()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo confirmar la transferencia', life: 3000 })
  }
}

const cancelTransfer = async () => {
  if (!selectedTransfer.value) return
  try {
    await transferService.cancel(selectedTransfer.value.id, { rowVersion: selectedTransfer.value.rowVersion })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Transferencia cancelada', life: 3000 })
    viewDetails(selectedTransfer.value.id)
    loadTransfers()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cancelar la transferencia', life: 3000 })
  }
}

const getStatusTagSeverity = (status: number) => {
  switch (status) {
    case 1: return 'warning'
    case 2: return 'success'
    case 3: return 'danger'
    default: return 'info'
  }
}

const getStatusLabel = (status: number) => {
  switch (status) {
    case 1: return 'Borrador'
    case 2: return 'Confirmada'
    case 3: return 'Cancelada'
    default: return 'Desconocido'
  }
}

onMounted(() => {
  loadWarehouses()
  loadProducts()
  loadTransfers()
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-xl font-serif font-bold tracking-wide text-slate-50 sm:text-2xl">Transferencias de Inventario</h1>
        <p class="text-sm text-slate-400 mt-1">Registra y administra las transferencias entre almacenes</p>
      </div>
      <Button label="Nueva Transferencia" icon="pi pi-plus" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="openCreateDialog" />
    </div>

    <div class="rounded-lg border border-slate-700 bg-slate-800 p-5 shadow-lg shadow-black/30">
      <div class="flex flex-wrap items-center gap-4 mb-4">
        <span class="p-input-icon-left flex-1 min-w-[200px]">
          <i class="pi pi-search" />
          <InputText v-model="filters.search" placeholder="Buscar..." class="w-full" @keyup.enter="loadTransfers" />
        </span>
        <Dropdown v-model="filters.estado" :options="statuses" optionLabel="label" optionValue="value" placeholder="Estado" class="w-full md:w-40" showClear @change="loadTransfers" />
        <Dropdown v-model="filters.almacenOrigenId" :options="warehouses" optionLabel="nombre" optionValue="id" placeholder="Origen" class="w-full md:w-48" showClear @change="loadTransfers" />
        <Dropdown v-model="filters.almacenDestinoId" :options="warehouses" optionLabel="nombre" optionValue="id" placeholder="Destino" class="w-full md:w-48" showClear @change="loadTransfers" />
        <Calendar v-model="filters.fechaDesdeUtc" placeholder="Desde" class="w-full md:w-44" showIcon @date-select="loadTransfers" />
      </div>

      <DataTable :value="transfers" :loading="loading" lazy :totalRecords="totalRecords" :paginator="true" :rows="10" @page="onPage" stripedRows responsiveLayout="scroll">
        <template #empty>No hay transferencias encontradas.</template>
        <Column field="numeroTransferencia" header="No. Transferencia"></Column>
        <Column field="almacenOrigenNombre" header="Origen"></Column>
        <Column field="almacenDestinoNombre" header="Destino"></Column>
        <Column field="fechaTransferenciaUtc" header="Fecha">
          <template #body="slotProps">
            {{ new Date(slotProps.data.fechaTransferenciaUtc).toLocaleDateString() }}
          </template>
        </Column>
        <Column header="Estado">
          <template #body="slotProps">
            <Tag :severity="getStatusTagSeverity(slotProps.data.estado)" :value="getStatusLabel(slotProps.data.estado)" />
          </template>
        </Column>
        <Column header="Acciones">
          <template #body="slotProps">
            <Button icon="pi pi-eye" text rounded aria-label="Ver" @click="viewDetails(slotProps.data.id)" />
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Create Dialog -->
    <Dialog v-model:visible="showCreateDialog" header="Nueva Transferencia" :modal="true" class="w-full max-w-4xl" :maximizable="true">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 mb-6">
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Almacén Origen *</label>
          <Dropdown v-model="createForm.almacenOrigenId" :options="warehouses" optionLabel="nombre" optionValue="id" placeholder="Seleccione origen" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Almacén Destino *</label>
          <Dropdown v-model="createForm.almacenDestinoId" :options="warehouses" optionLabel="nombre" optionValue="id" placeholder="Seleccione destino" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">No. Transferencia *</label>
          <InputText v-model="createForm.numeroTransferencia" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Fecha *</label>
          <Calendar v-model="tempDate" showIcon class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Motivo *</label>
          <InputText v-model="createForm.motivo" placeholder="Ej. Reabastecimiento..." class="w-full" />
        </div>
        <div class="flex flex-col gap-2 md:col-span-2">
          <label class="font-medium text-gray-700">Observación</label>
          <Textarea v-model="createForm.observacion" rows="2" class="w-full" />
        </div>
      </div>

      <div class="border-t pt-4">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold">Productos a Transferir</h3>
          <Button label="Agregar Producto" icon="pi pi-plus" size="small" @click="addLineItem" />
        </div>
        
        <DataTable :value="createForm.detalles" responsiveLayout="scroll">
          <template #empty>Agregue productos a transferir.</template>
          <Column header="Producto" class="w-2/3">
            <template #body="slotProps">
              <Dropdown v-model="slotProps.data.productoId" :options="products" optionLabel="nombre" optionValue="id" placeholder="Producto" filter class="w-full" />
            </template>
          </Column>
          <Column header="Cantidad">
            <template #body="slotProps">
              <InputNumber v-model="slotProps.data.cantidad" inputId="minmax-buttons" mode="decimal" showButtons :min="1" class="w-full" />
            </template>
          </Column>
          <Column header="">
            <template #body="slotProps">
              <Button icon="pi pi-trash" severity="danger" text rounded aria-label="Eliminar" @click="removeLineItem(slotProps.index)" />
            </template>
          </Column>
        </DataTable>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="showCreateDialog = false" />
        <Button label="Guardar Borrador" icon="pi pi-save" :loading="saving" @click="saveTransfer" />
      </template>
    </Dialog>

    <!-- Detail Dialog -->
    <Dialog v-model:visible="showDetailDialog" header="Detalle de Transferencia" :modal="true" class="w-full max-w-3xl">
      <div v-if="loadingDetail" class="flex justify-center p-6">
        <i class="pi pi-spin pi-spinner text-4xl"></i>
      </div>
      <div v-else-if="selectedTransfer">
        <div class="flex justify-between items-start mb-6">
          <div>
            <h2 class="text-xl font-bold">{{ selectedTransfer.numeroTransferencia }}</h2>
            <p class="text-gray-500">Origen: <span class="font-semibold text-gray-800">{{ selectedTransfer.almacenOrigenNombre }}</span></p>
            <p class="text-gray-500">Destino: <span class="font-semibold text-gray-800">{{ selectedTransfer.almacenDestinoNombre }}</span></p>
            <p class="text-gray-500">Fecha: {{ new Date(selectedTransfer.fechaTransferenciaUtc).toLocaleDateString() }}</p>
            <p class="text-gray-500">Motivo: {{ selectedTransfer.motivo }}</p>
          </div>
          <Tag :severity="getStatusTagSeverity(selectedTransfer.estado)" :value="getStatusLabel(selectedTransfer.estado)" class="text-lg px-3 py-1" />
        </div>

        <DataTable :value="selectedTransfer.detalles" responsiveLayout="scroll" class="mb-6">
          <Column field="productoCodigo" header="Código"></Column>
          <Column field="productoNombre" header="Producto"></Column>
          <Column field="cantidad" header="Cant."></Column>
        </DataTable>
      </div>
      <template #footer>
        <Button label="Cerrar" icon="pi pi-times" text @click="showDetailDialog = false" />
        <Button v-if="selectedTransfer?.estado === 1" label="Cancelar" icon="pi pi-ban" severity="danger" outlined @click="cancelTransfer" />
        <Button v-if="selectedTransfer?.estado === 1" label="Confirmar Transferencia" icon="pi pi-check" severity="success" @click="confirmTransfer" />
      </template>
    </Dialog>
  </div>
</template>
