<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { purchaseService } from '@/services/purchaseService'
import { supplierService } from '@/services/supplierService'
import { warehouseService } from '@/services/warehouseService'
import { productService } from '@/services/productService'
import { useToast } from 'primevue/usetoast'
import type { 
  CompanyPurchaseListItemDto,
  CompanyPurchaseDetailDto,
  CreateCompanyPurchaseRequestDto,
  CreateCompanyPurchaseItemRequestDto,
  CompanySupplierListItemDto,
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
import Toolbar from 'primevue/toolbar'

const toast = useToast()

const purchases = ref<CompanyPurchaseListItemDto[]>([])
const suppliers = ref<CompanySupplierListItemDto[]>([])
const warehouses = ref<CompanyWarehouseListItemDto[]>([])
const products = ref<CompanyProductListItemDto[]>([])

const loading = ref(false)
const loadingDetail = ref(false)
const saving = ref(false)

const filters = ref({
  search: '',
  estado: null as number | null,
  proveedorId: null as string | null,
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
const selectedPurchase = ref<CompanyPurchaseDetailDto | null>(null)

const createForm = ref<CreateCompanyPurchaseRequestDto>({
  proveedorId: '',
  almacenId: '',
  numeroCompra: '',
  numeroFacturaProveedor: '',
  fechaCompraUtc: new Date().toISOString(),
  observacion: '',
  detalles: []
})
const tempDate = ref(new Date())

const loadSuppliers = async () => {
  try {
    const res = await supplierService.getPaged({ pageSize: 100 })
    suppliers.value = res.items
  } catch (error) {
    console.error(error)
  }
}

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

const loadPurchases = async () => {
  loading.value = true
  try {
    const res = await purchaseService.getPaged({
      page: page.value,
      pageSize: 10,
      search: filters.value.search || undefined,
      estado: filters.value.estado || undefined,
      proveedorId: filters.value.proveedorId || undefined,
      fechaDesdeUtc: filters.value.fechaDesdeUtc ? filters.value.fechaDesdeUtc.toISOString() : undefined,
      fechaHastaUtc: filters.value.fechaHastaUtc ? filters.value.fechaHastaUtc.toISOString() : undefined
    })
    purchases.value = res.items
    totalRecords.value = res.totalItems
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las compras', life: 3000 })
  } finally {
    loading.value = false
  }
}

const onPage = (event: any) => {
  page.value = event.page + 1
  loadPurchases()
}

const openCreateDialog = () => {
  createForm.value = {
    proveedorId: '',
    almacenId: '',
    numeroCompra: `COMP-${Date.now().toString().slice(-6)}`,
    numeroFacturaProveedor: '',
    fechaCompraUtc: new Date().toISOString(),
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
    cantidad: 1,
    costoUnitario: 0,
    descuento: 0,
    impuesto: 0
  })
}

const removeLineItem = (index: number) => {
  createForm.value.detalles.splice(index, 1)
}

const savePurchase = async () => {
  if (!createForm.value.proveedorId || !createForm.value.almacenId || createForm.value.detalles.length === 0) {
    toast.add({ severity: 'warn', summary: 'Advertencia', detail: 'Complete los campos obligatorios y agregue al menos un producto', life: 3000 })
    return
  }
  
  saving.value = true
  try {
    createForm.value.fechaCompraUtc = tempDate.value.toISOString()
    await purchaseService.create(createForm.value)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Compra creada correctamente', life: 3000 })
    showCreateDialog.value = false
    loadPurchases()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Hubo un error al crear la compra', life: 3000 })
  } finally {
    saving.value = false
  }
}

const viewDetails = async (id: string) => {
  loadingDetail.value = true
  showDetailDialog.value = true
  try {
    selectedPurchase.value = await purchaseService.getById(id)
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el detalle de la compra', life: 3000 })
    showDetailDialog.value = false
  } finally {
    loadingDetail.value = false
  }
}

const confirmPurchase = async () => {
  if (!selectedPurchase.value) return
  try {
    await purchaseService.confirm(selectedPurchase.value.id, { rowVersion: selectedPurchase.value.rowVersion })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Compra confirmada', life: 3000 })
    viewDetails(selectedPurchase.value.id)
    loadPurchases()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo confirmar la compra', life: 3000 })
  }
}

const cancelPurchase = async () => {
  if (!selectedPurchase.value) return
  try {
    await purchaseService.cancel(selectedPurchase.value.id, { rowVersion: selectedPurchase.value.rowVersion })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Compra cancelada', life: 3000 })
    viewDetails(selectedPurchase.value.id)
    loadPurchases()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cancelar la compra', life: 3000 })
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

const createTotal = computed(() => {
  return createForm.value.detalles.reduce((sum, item) => {
    const sub = item.cantidad * item.costoUnitario
    const desc = item.descuento || 0
    const imp = item.impuesto || 0
    return sum + (sub - desc + imp)
  }, 0)
})

const onProductChange = (item: CreateCompanyPurchaseItemRequestDto) => {
  const product = products.value.find(p => p.id === item.productoId)
  if (product) {
    item.costoUnitario = product.costo
  }
}

onMounted(() => {
  loadSuppliers()
  loadWarehouses()
  loadProducts()
  loadPurchases()
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-xl font-serif font-bold tracking-wide text-slate-50 sm:text-2xl">Compras</h1>
        <p class="text-sm text-slate-400 mt-1">Registra y administra las compras a proveedores</p>
      </div>
      <Button label="Nueva Compra" icon="pi pi-plus" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="openCreateDialog" />
    </div>

    <div class="rounded-lg border border-slate-700 bg-slate-800 p-5 shadow-lg shadow-black/30">
      <div class="flex flex-wrap items-center gap-4 mb-4">
        <span class="p-input-icon-left flex-1 min-w-[200px]">
          <i class="pi pi-search" />
          <InputText v-model="filters.search" placeholder="Buscar..." class="w-full" @keyup.enter="loadPurchases" />
        </span>
        <Dropdown v-model="filters.estado" :options="statuses" optionLabel="label" optionValue="value" placeholder="Estado" class="w-full md:w-48" showClear @change="loadPurchases" />
        <Dropdown v-model="filters.proveedorId" :options="suppliers" optionLabel="nombre" optionValue="id" placeholder="Proveedor" class="w-full md:w-56" showClear @change="loadPurchases" />
        <Calendar v-model="filters.fechaDesdeUtc" placeholder="Desde" class="w-full md:w-44" showIcon @date-select="loadPurchases" />
        <Calendar v-model="filters.fechaHastaUtc" placeholder="Hasta" class="w-full md:w-44" showIcon @date-select="loadPurchases" />
      </div>

      <DataTable :value="purchases" :loading="loading" lazy :totalRecords="totalRecords" :paginator="true" :rows="10" @page="onPage" stripedRows responsiveLayout="scroll">
        <template #empty>No hay compras encontradas.</template>
        <Column field="numeroCompra" header="No. Compra"></Column>
        <Column field="proveedorNombre" header="Proveedor"></Column>
        <Column field="almacenNombre" header="Almacén"></Column>
        <Column field="fechaCompraUtc" header="Fecha">
          <template #body="slotProps">
            {{ new Date(slotProps.data.fechaCompraUtc).toLocaleDateString() }}
          </template>
        </Column>
        <Column field="total" header="Total">
          <template #body="slotProps">
            ${{ slotProps.data.total.toFixed(2) }}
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
    <Dialog v-model:visible="showCreateDialog" header="Nueva Compra" :modal="true" class="w-full max-w-5xl" :maximizable="true">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-2 mb-6">
        <div class="flex flex-col gap-2 md:col-span-2">
          <label class="font-medium text-gray-700">Proveedor *</label>
          <Dropdown v-model="createForm.proveedorId" :options="suppliers" optionLabel="nombre" optionValue="id" placeholder="Seleccione proveedor" filter class="w-full" />
        </div>
        <div class="flex flex-col gap-2 md:col-span-2">
          <label class="font-medium text-gray-700">Almacén *</label>
          <Dropdown v-model="createForm.almacenId" :options="warehouses" optionLabel="nombre" optionValue="id" placeholder="Seleccione almacén" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">No. Compra *</label>
          <InputText v-model="createForm.numeroCompra" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">No. Factura</label>
          <InputText v-model="createForm.numeroFacturaProveedor" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Fecha de Compra *</label>
          <Calendar v-model="tempDate" showIcon class="w-full" />
        </div>
        <div class="flex flex-col gap-2 md:col-span-4">
          <label class="font-medium text-gray-700">Observación</label>
          <Textarea v-model="createForm.observacion" rows="2" class="w-full" />
        </div>
      </div>

      <div class="border-t pt-4">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold">Detalles de Compra</h3>
          <Button label="Agregar Producto" icon="pi pi-plus" size="small" @click="addLineItem" />
        </div>
        
        <DataTable :value="createForm.detalles" responsiveLayout="scroll">
          <template #empty>Agregue productos a la compra.</template>
          <Column header="Producto" class="w-1/3">
            <template #body="slotProps">
              <Dropdown v-model="slotProps.data.productoId" :options="products" optionLabel="nombre" optionValue="id" placeholder="Producto" filter class="w-full" @change="onProductChange(slotProps.data)" />
            </template>
          </Column>
          <Column header="Cantidad">
            <template #body="slotProps">
              <InputNumber v-model="slotProps.data.cantidad" inputId="minmax-buttons" mode="decimal" showButtons :min="1" class="w-full" />
            </template>
          </Column>
          <Column header="Costo Unit.">
            <template #body="slotProps">
              <InputNumber v-model="slotProps.data.costoUnitario" mode="currency" currency="USD" locale="en-US" class="w-full" />
            </template>
          </Column>
          <Column header="Descuento">
            <template #body="slotProps">
              <InputNumber v-model="slotProps.data.descuento" mode="currency" currency="USD" locale="en-US" class="w-full" />
            </template>
          </Column>
          <Column header="Impuesto">
            <template #body="slotProps">
              <InputNumber v-model="slotProps.data.impuesto" mode="currency" currency="USD" locale="en-US" class="w-full" />
            </template>
          </Column>
          <Column header="Subtotal">
            <template #body="slotProps">
              ${{ ((slotProps.data.cantidad * slotProps.data.costoUnitario) - (slotProps.data.descuento || 0) + (slotProps.data.impuesto || 0)).toFixed(2) }}
            </template>
          </Column>
          <Column header="">
            <template #body="slotProps">
              <Button icon="pi pi-trash" severity="danger" text rounded aria-label="Eliminar" @click="removeLineItem(slotProps.index)" />
            </template>
          </Column>
        </DataTable>

        <div class="flex justify-end mt-4">
          <div class="text-xl font-bold">Total: ${{ createTotal.toFixed(2) }}</div>
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="showCreateDialog = false" />
        <Button label="Guardar Borrador" icon="pi pi-save" :loading="saving" @click="savePurchase" />
      </template>
    </Dialog>

    <!-- Detail Dialog -->
    <Dialog v-model:visible="showDetailDialog" header="Detalle de Compra" :modal="true" class="w-full max-w-4xl">
      <div v-if="loadingDetail" class="flex justify-center p-6">
        <i class="pi pi-spin pi-spinner text-4xl"></i>
      </div>
      <div v-else-if="selectedPurchase">
        <div class="flex justify-between items-start mb-6">
          <div>
            <h2 class="text-xl font-bold">{{ selectedPurchase.numeroCompra }}</h2>
            <p class="text-gray-500">Proveedor: {{ selectedPurchase.proveedorNombre }}</p>
            <p class="text-gray-500">Almacén: {{ selectedPurchase.almacenNombre }}</p>
            <p class="text-gray-500">Fecha: {{ new Date(selectedPurchase.fechaCompraUtc).toLocaleDateString() }}</p>
          </div>
          <Tag :severity="getStatusTagSeverity(selectedPurchase.estado)" :value="getStatusLabel(selectedPurchase.estado)" class="text-lg px-3 py-1" />
        </div>

        <DataTable :value="selectedPurchase.detalles" responsiveLayout="scroll" class="mb-6">
          <Column field="productoCodigo" header="Código"></Column>
          <Column field="productoNombre" header="Producto"></Column>
          <Column field="cantidad" header="Cant."></Column>
          <Column field="costoUnitario" header="Costo Unit.">
            <template #body="sp">${{ sp.data.costoUnitario.toFixed(2) }}</template>
          </Column>
          <Column field="descuento" header="Desc.">
            <template #body="sp">${{ sp.data.descuento.toFixed(2) }}</template>
          </Column>
          <Column field="impuesto" header="Imp.">
            <template #body="sp">${{ sp.data.impuesto.toFixed(2) }}</template>
          </Column>
          <Column field="total" header="Total">
            <template #body="sp">${{ sp.data.total.toFixed(2) }}</template>
          </Column>
        </DataTable>

        <div class="flex justify-end text-right">
          <div class="w-64">
            <div class="flex justify-between mb-2"><span>Subtotal:</span> <span>${{ selectedPurchase.subtotal.toFixed(2) }}</span></div>
            <div class="flex justify-between mb-2 text-green-600"><span>Descuento:</span> <span>-${{ selectedPurchase.descuento.toFixed(2) }}</span></div>
            <div class="flex justify-between mb-2"><span>Impuesto:</span> <span>${{ selectedPurchase.impuesto.toFixed(2) }}</span></div>
            <div class="flex justify-between font-bold text-xl mt-2 pt-2 border-t"><span>Total:</span> <span>${{ selectedPurchase.total.toFixed(2) }}</span></div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button label="Cerrar" icon="pi pi-times" text @click="showDetailDialog = false" />
        <Button v-if="selectedPurchase?.estado === 1" label="Cancelar Compra" icon="pi pi-ban" severity="danger" outlined @click="cancelPurchase" />
        <Button v-if="selectedPurchase?.estado === 1" label="Confirmar y Recibir" icon="pi pi-check" severity="success" @click="confirmPurchase" />
      </template>
    </Dialog>
  </div>
</template>
