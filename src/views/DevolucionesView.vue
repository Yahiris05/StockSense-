<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { returnService } from '@/services/returnService'
import { purchaseService } from '@/services/purchaseService'
import { saleService } from '@/services/saleService'
import { useToast } from 'primevue/usetoast'
import type { 
  CompanyPurchaseReturnListItemDto,
  CompanySalesReturnListItemDto,
  CompanyPurchaseReturnDetailDto,
  CompanySalesReturnDetailDto,
  CreateCompanyPurchaseReturnRequestDto,
  CreateCompanySalesReturnRequestDto,
  CompanyPurchaseListItemDto,
  CompanySaleListItemDto,
  CompanyPurchaseDetailDto,
  CompanySaleDetailDto
} from '@/types'

import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import Tag from 'primevue/tag'

const toast = useToast()

// Data for Tabs
const purchaseReturns = ref<CompanyPurchaseReturnListItemDto[]>([])
const salesReturns = ref<CompanySalesReturnListItemDto[]>([])

// Reference Data for Dropdowns
const purchases = ref<CompanyPurchaseListItemDto[]>([])
const sales = ref<CompanySaleListItemDto[]>([])

// Loading states
const loadingPR = ref(false)
const loadingSR = ref(false)
const saving = ref(false)
const loadingDetail = ref(false)

const prPage = ref(1)
const prTotal = ref(0)

const srPage = ref(1)
const srTotal = ref(0)

const statuses = [
  { label: 'Borrador', value: 1 },
  { label: 'Confirmada', value: 2 },
  { label: 'Cancelada', value: 3 }
]

// Dialogs
const showPRDialog = ref(false)
const showSRDialog = ref(false)
const showPRDetail = ref(false)
const showSRDetail = ref(false)

// Forms
const prForm = ref<CreateCompanyPurchaseReturnRequestDto>({
  compraId: '',
  numeroDevolucion: '',
  fechaDevolucionUtc: new Date().toISOString(),
  motivo: '',
  observacion: '',
  detalles: []
})

const srForm = ref<CreateCompanySalesReturnRequestDto>({
  ventaId: '',
  numeroDevolucion: '',
  fechaDevolucionUtc: new Date().toISOString(),
  motivo: '',
  observacion: '',
  detalles: []
})

const selectedPurchaseForReturn = ref<CompanyPurchaseDetailDto | null>(null)
const selectedSaleForReturn = ref<CompanySaleDetailDto | null>(null)

const selectedPR = ref<CompanyPurchaseReturnDetailDto | null>(null)
const selectedSR = ref<CompanySalesReturnDetailDto | null>(null)

const loadPurchases = async () => {
  try {
    const res = await purchaseService.getPaged({ estado: 2, pageSize: 100 }) // Only confirmed purchases
    purchases.value = res.items
  } catch (error) {
    console.error(error)
  }
}

const loadSales = async () => {
  try {
    const res = await saleService.getPaged({ estado: 2, pageSize: 100 }) // Only confirmed sales
    sales.value = res.items
  } catch (error) {
    console.error(error)
  }
}

const loadPurchaseReturns = async () => {
  loadingPR.value = true
  try {
    const res = await returnService.getPurchaseReturnsPaged({
      page: prPage.value,
      pageSize: 10
    })
    purchaseReturns.value = res.items
    prTotal.value = res.totalItems
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar devoluciones de compra', life: 3000 })
  } finally {
    loadingPR.value = false
  }
}

const loadSalesReturns = async () => {
  loadingSR.value = true
  try {
    const res = await returnService.getSalesReturnsPaged({
      page: srPage.value,
      pageSize: 10
    })
    salesReturns.value = res.items
    srTotal.value = res.totalItems
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar devoluciones de venta', life: 3000 })
  } finally {
    loadingSR.value = false
  }
}

const onPRPage = (event: any) => {
  prPage.value = event.page + 1
  loadPurchaseReturns()
}

const onSRPage = (event: any) => {
  srPage.value = event.page + 1
  loadSalesReturns()
}

// Purchase Return Actions
const openPRDialog = () => {
  prForm.value = {
    compraId: '',
    numeroDevolucion: `DEV-C-${Date.now().toString().slice(-6)}`,
    fechaDevolucionUtc: new Date().toISOString(),
    motivo: '',
    observacion: '',
    detalles: []
  }
  selectedPurchaseForReturn.value = null
  showPRDialog.value = true
}

const onPurchaseSelect = async () => {
  if (!prForm.value.compraId) {
    selectedPurchaseForReturn.value = null
    prForm.value.detalles = []
    return
  }
  try {
    const detail = await purchaseService.getById(prForm.value.compraId)
    selectedPurchaseForReturn.value = detail
    prForm.value.detalles = detail.detalles.map(d => ({
      compraDetalleId: d.id,
      cantidad: 0,
      impuesto: 0
    }))
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar detalle de compra', life: 3000 })
  }
}

const savePR = async () => {
  if (!prForm.value.compraId || !prForm.value.motivo) {
    toast.add({ severity: 'warn', summary: 'Advertencia', detail: 'Complete los campos obligatorios', life: 3000 })
    return
  }
  const validDetails = prForm.value.detalles.filter(d => d.cantidad > 0)
  if (validDetails.length === 0) {
    toast.add({ severity: 'warn', summary: 'Advertencia', detail: 'Debe devolver al menos un producto', life: 3000 })
    return
  }
  
  saving.value = true
  try {
    const payload = { ...prForm.value, detalles: validDetails }
    await returnService.createPurchaseReturn(payload)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Devolución de compra creada', life: 3000 })
    showPRDialog.value = false
    loadPurchaseReturns()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al crear devolución', life: 3000 })
  } finally {
    saving.value = false
  }
}

const viewPRDetail = async (id: string) => {
  loadingDetail.value = true
  showPRDetail.value = true
  try {
    selectedPR.value = await returnService.getPurchaseReturnById(id)
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar detalle', life: 3000 })
    showPRDetail.value = false
  } finally {
    loadingDetail.value = false
  }
}

const confirmPR = async () => {
  if (!selectedPR.value) return
  try {
    await returnService.confirmPurchaseReturn(selectedPR.value.id, selectedPR.value.rowVersion)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Devolución confirmada', life: 3000 })
    viewPRDetail(selectedPR.value.id)
    loadPurchaseReturns()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al confirmar', life: 3000 })
  }
}

const cancelPR = async () => {
  if (!selectedPR.value) return
  try {
    await returnService.cancelPurchaseReturn(selectedPR.value.id, selectedPR.value.rowVersion)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Devolución cancelada', life: 3000 })
    viewPRDetail(selectedPR.value.id)
    loadPurchaseReturns()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cancelar', life: 3000 })
  }
}


// Sales Return Actions
const openSRDialog = () => {
  srForm.value = {
    ventaId: '',
    numeroDevolucion: `DEV-V-${Date.now().toString().slice(-6)}`,
    fechaDevolucionUtc: new Date().toISOString(),
    motivo: '',
    observacion: '',
    detalles: []
  }
  selectedSaleForReturn.value = null
  showSRDialog.value = true
}

const onSaleSelect = async () => {
  if (!srForm.value.ventaId) {
    selectedSaleForReturn.value = null
    srForm.value.detalles = []
    return
  }
  try {
    const detail = await saleService.getById(srForm.value.ventaId)
    selectedSaleForReturn.value = detail
    srForm.value.detalles = detail.detalles.map(d => ({
      ventaDetalleId: d.id,
      cantidad: 0,
      impuesto: 0
    }))
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar detalle de venta', life: 3000 })
  }
}

const saveSR = async () => {
  if (!srForm.value.ventaId || !srForm.value.motivo) {
    toast.add({ severity: 'warn', summary: 'Advertencia', detail: 'Complete los campos obligatorios', life: 3000 })
    return
  }
  const validDetails = srForm.value.detalles.filter(d => d.cantidad > 0)
  if (validDetails.length === 0) {
    toast.add({ severity: 'warn', summary: 'Advertencia', detail: 'Debe devolver al menos un producto', life: 3000 })
    return
  }
  
  saving.value = true
  try {
    const payload = { ...srForm.value, detalles: validDetails }
    await returnService.createSalesReturn(payload)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Devolución de venta creada', life: 3000 })
    showSRDialog.value = false
    loadSalesReturns()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al crear devolución', life: 3000 })
  } finally {
    saving.value = false
  }
}

const viewSRDetail = async (id: string) => {
  loadingDetail.value = true
  showSRDetail.value = true
  try {
    selectedSR.value = await returnService.getSalesReturnById(id)
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar detalle', life: 3000 })
    showSRDetail.value = false
  } finally {
    loadingDetail.value = false
  }
}

const confirmSR = async () => {
  if (!selectedSR.value) return
  try {
    await returnService.confirmSalesReturn(selectedSR.value.id, selectedSR.value.rowVersion)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Devolución confirmada', life: 3000 })
    viewSRDetail(selectedSR.value.id)
    loadSalesReturns()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al confirmar', life: 3000 })
  }
}

const cancelSR = async () => {
  if (!selectedSR.value) return
  try {
    await returnService.cancelSalesReturn(selectedSR.value.id, selectedSR.value.rowVersion)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Devolución cancelada', life: 3000 })
    viewSRDetail(selectedSR.value.id)
    loadSalesReturns()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cancelar', life: 3000 })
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
  loadPurchases()
  loadSales()
  loadPurchaseReturns()
  loadSalesReturns()
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Devoluciones</h1>
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-gray-200">
      <Tabs value="0">
        <TabList>
          <Tab value="0">Devoluciones de Compra</Tab>
          <Tab value="1">Devoluciones de Venta</Tab>
        </TabList>
        <TabPanels>
          <!-- COMPRAS -->
          <TabPanel value="0">
            <div class="mb-4">
              <Button label="Nueva Devolución de Compra" icon="pi pi-plus" @click="openPRDialog" />
            </div>
            <DataTable :value="purchaseReturns" :loading="loadingPR" lazy :totalRecords="prTotal" :paginator="true" :rows="10" @page="onPRPage" stripedRows responsiveLayout="scroll">
              <template #empty>No hay devoluciones encontradas.</template>
              <Column field="numeroDevolucion" header="No. Dev."></Column>
              <Column field="numeroCompra" header="No. Compra"></Column>
              <Column field="fechaDevolucionUtc" header="Fecha">
                <template #body="slotProps">
                  {{ new Date(slotProps.data.fechaDevolucionUtc).toLocaleDateString() }}
                </template>
              </Column>
              <Column field="total" header="Total">
                <template #body="slotProps">${{ slotProps.data.total.toFixed(2) }}</template>
              </Column>
              <Column header="Estado">
                <template #body="slotProps">
                  <Tag :severity="getStatusTagSeverity(slotProps.data.estado)" :value="getStatusLabel(slotProps.data.estado)" />
                </template>
              </Column>
              <Column header="Acciones">
                <template #body="slotProps">
                  <Button icon="pi pi-eye" text rounded aria-label="Ver" @click="viewPRDetail(slotProps.data.id)" />
                </template>
              </Column>
            </DataTable>
          </TabPanel>

          <!-- VENTAS -->
          <TabPanel value="1">
            <div class="mb-4">
              <Button label="Nueva Devolución de Venta" icon="pi pi-plus" @click="openSRDialog" />
            </div>
            <DataTable :value="salesReturns" :loading="loadingSR" lazy :totalRecords="srTotal" :paginator="true" :rows="10" @page="onSRPage" stripedRows responsiveLayout="scroll">
              <template #empty>No hay devoluciones encontradas.</template>
              <Column field="numeroDevolucion" header="No. Dev."></Column>
              <Column field="numeroVenta" header="No. Venta"></Column>
              <Column field="fechaDevolucionUtc" header="Fecha">
                <template #body="slotProps">
                  {{ new Date(slotProps.data.fechaDevolucionUtc).toLocaleDateString() }}
                </template>
              </Column>
              <Column field="total" header="Total">
                <template #body="slotProps">${{ slotProps.data.total.toFixed(2) }}</template>
              </Column>
              <Column header="Estado">
                <template #body="slotProps">
                  <Tag :severity="getStatusTagSeverity(slotProps.data.estado)" :value="getStatusLabel(slotProps.data.estado)" />
                </template>
              </Column>
              <Column header="Acciones">
                <template #body="slotProps">
                  <Button icon="pi pi-eye" text rounded aria-label="Ver" @click="viewSRDetail(slotProps.data.id)" />
                </template>
              </Column>
            </DataTable>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </div>

    <!-- Create PR Dialog -->
    <Dialog v-model:visible="showPRDialog" header="Nueva Devolución de Compra" :modal="true" class="w-full max-w-4xl" :maximizable="true">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 mb-6">
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Compra Original *</label>
          <Dropdown v-model="prForm.compraId" :options="purchases" optionLabel="numeroCompra" optionValue="id" placeholder="Seleccione compra" class="w-full" filter @change="onPurchaseSelect" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">No. Devolución *</label>
          <InputText v-model="prForm.numeroDevolucion" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Motivo *</label>
          <InputText v-model="prForm.motivo" placeholder="Ej. Producto dañado" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Observación</label>
          <InputText v-model="prForm.observacion" class="w-full" />
        </div>
      </div>

      <div class="border-t pt-4" v-if="selectedPurchaseForReturn">
        <h3 class="text-lg font-semibold mb-4">Productos de la Compra</h3>
        <DataTable :value="prForm.detalles" responsiveLayout="scroll">
          <Column header="Producto">
            <template #body="sp">
              {{ selectedPurchaseForReturn?.detalles.find(d => d.id === sp.data.compraDetalleId)?.productoNombre }}
            </template>
          </Column>
          <Column header="Cant. Comprada">
            <template #body="sp">
              {{ selectedPurchaseForReturn?.detalles.find(d => d.id === sp.data.compraDetalleId)?.cantidad }}
            </template>
          </Column>
          <Column header="Cant. a Devolver">
            <template #body="sp">
              <InputNumber v-model="sp.data.cantidad" inputId="minmax-buttons" mode="decimal" showButtons :min="0" :max="selectedPurchaseForReturn?.detalles.find(d => d.id === sp.data.compraDetalleId)?.cantidad || 0" class="w-32" />
            </template>
          </Column>
        </DataTable>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="showPRDialog = false" />
        <Button label="Guardar Borrador" icon="pi pi-save" :loading="saving" @click="savePR" />
      </template>
    </Dialog>

    <!-- Create SR Dialog -->
    <Dialog v-model:visible="showSRDialog" header="Nueva Devolución de Venta" :modal="true" class="w-full max-w-4xl" :maximizable="true">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 mb-6">
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Venta Original *</label>
          <Dropdown v-model="srForm.ventaId" :options="sales" optionLabel="numeroVenta" optionValue="id" placeholder="Seleccione venta" class="w-full" filter @change="onSaleSelect" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">No. Devolución *</label>
          <InputText v-model="srForm.numeroDevolucion" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Motivo *</label>
          <InputText v-model="srForm.motivo" placeholder="Ej. Cliente insatisfecho" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Observación</label>
          <InputText v-model="srForm.observacion" class="w-full" />
        </div>
      </div>

      <div class="border-t pt-4" v-if="selectedSaleForReturn">
        <h3 class="text-lg font-semibold mb-4">Productos de la Venta</h3>
        <DataTable :value="srForm.detalles" responsiveLayout="scroll">
          <Column header="Producto">
            <template #body="sp">
              {{ selectedSaleForReturn?.detalles.find(d => d.id === sp.data.ventaDetalleId)?.productoNombre }}
            </template>
          </Column>
          <Column header="Cant. Vendida">
            <template #body="sp">
              {{ selectedSaleForReturn?.detalles.find(d => d.id === sp.data.ventaDetalleId)?.cantidad }}
            </template>
          </Column>
          <Column header="Cant. a Devolver">
            <template #body="sp">
              <InputNumber v-model="sp.data.cantidad" inputId="minmax-buttons" mode="decimal" showButtons :min="0" :max="selectedSaleForReturn?.detalles.find(d => d.id === sp.data.ventaDetalleId)?.cantidad || 0" class="w-32" />
            </template>
          </Column>
        </DataTable>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="showSRDialog = false" />
        <Button label="Guardar Borrador" icon="pi pi-save" :loading="saving" @click="saveSR" />
      </template>
    </Dialog>

    <!-- PR Detail Dialog -->
    <Dialog v-model:visible="showPRDetail" header="Detalle Devolución de Compra" :modal="true" class="w-full max-w-3xl">
      <div v-if="loadingDetail" class="flex justify-center p-6"><i class="pi pi-spin pi-spinner text-4xl"></i></div>
      <div v-else-if="selectedPR">
        <div class="flex justify-between items-start mb-6">
          <div>
            <h2 class="text-xl font-bold">{{ selectedPR.numeroDevolucion }}</h2>
            <p class="text-gray-500">Compra: {{ selectedPR.numeroCompra }}</p>
            <p class="text-gray-500">Motivo: {{ selectedPR.motivo }}</p>
          </div>
          <Tag :severity="getStatusTagSeverity(selectedPR.estado)" :value="getStatusLabel(selectedPR.estado)" class="text-lg px-3 py-1" />
        </div>
        <DataTable :value="selectedPR.detalles" responsiveLayout="scroll" class="mb-6">
          <Column field="productoNombre" header="Producto"></Column>
          <Column field="cantidad" header="Cant. Devuelta"></Column>
          <Column field="total" header="Total">
            <template #body="sp">${{ sp.data.total.toFixed(2) }}</template>
          </Column>
        </DataTable>
      </div>
      <template #footer>
        <Button label="Cerrar" icon="pi pi-times" text @click="showPRDetail = false" />
        <Button v-if="selectedPR?.estado === 1" label="Cancelar" icon="pi pi-ban" severity="danger" outlined @click="cancelPR" />
        <Button v-if="selectedPR?.estado === 1" label="Confirmar" icon="pi pi-check" severity="success" @click="confirmPR" />
      </template>
    </Dialog>

    <!-- SR Detail Dialog -->
    <Dialog v-model:visible="showSRDetail" header="Detalle Devolución de Venta" :modal="true" class="w-full max-w-3xl">
      <div v-if="loadingDetail" class="flex justify-center p-6"><i class="pi pi-spin pi-spinner text-4xl"></i></div>
      <div v-else-if="selectedSR">
        <div class="flex justify-between items-start mb-6">
          <div>
            <h2 class="text-xl font-bold">{{ selectedSR.numeroDevolucion }}</h2>
            <p class="text-gray-500">Venta: {{ selectedSR.numeroVenta }}</p>
            <p class="text-gray-500">Motivo: {{ selectedSR.motivo }}</p>
          </div>
          <Tag :severity="getStatusTagSeverity(selectedSR.estado)" :value="getStatusLabel(selectedSR.estado)" class="text-lg px-3 py-1" />
        </div>
        <DataTable :value="selectedSR.detalles" responsiveLayout="scroll" class="mb-6">
          <Column field="productoNombre" header="Producto"></Column>
          <Column field="cantidad" header="Cant. Devuelta"></Column>
          <Column field="total" header="Total">
            <template #body="sp">${{ sp.data.total.toFixed(2) }}</template>
          </Column>
        </DataTable>
      </div>
      <template #footer>
        <Button label="Cerrar" icon="pi pi-times" text @click="showSRDetail = false" />
        <Button v-if="selectedSR?.estado === 1" label="Cancelar" icon="pi pi-ban" severity="danger" outlined @click="cancelSR" />
        <Button v-if="selectedSR?.estado === 1" label="Confirmar" icon="pi pi-check" severity="success" @click="confirmSR" />
      </template>
    </Dialog>
  </div>
</template>
