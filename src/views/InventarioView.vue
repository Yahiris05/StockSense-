<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { inventoryService } from '@/services/inventoryService'
import { warehouseService } from '@/services/warehouseService'
import { categoryService } from '@/services/categoryService'
import { productService } from '@/services/productService'
import { useToast } from 'primevue/usetoast'
import type { 
  InventoryStockDto, 
  InventoryMovementDto, 
  CompanyWarehouseListItemDto, 
  CategoryDto, 
  CompanyProductListItemDto,
  CreateInventoryAdjustmentRequestDto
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
import Checkbox from 'primevue/checkbox'
import Calendar from 'primevue/calendar'
import Tag from 'primevue/tag'

const toast = useToast()

// Data
const stocks = ref<InventoryStockDto[]>([])
const movements = ref<InventoryMovementDto[]>([])
const warehouses = ref<CompanyWarehouseListItemDto[]>([])
const categories = ref<CategoryDto[]>([])
const products = ref<CompanyProductListItemDto[]>([])

// Loading states
const loadingStock = ref(false)
const loadingMovements = ref(false)
const loadingAdjustment = ref(false)

// Filters for Stock
const stockFilters = ref({
  search: '',
  almacenId: null as string | null,
  categoriaProductoId: null as string | null,
  soloConStock: false,
  bajoMinimo: false
})
const totalStockRecords = ref(0)
const stockPage = ref(1)

// Filters for Movements
const movementFilters = ref({
  search: '',
  almacenId: null as string | null,
  tipoMovimiento: null as number | null,
  desdeUtc: null as Date | null,
  hastaUtc: null as Date | null
})
const totalMovementRecords = ref(0)
const movementPage = ref(1)

// Adjustment Dialog
const showAdjustmentDialog = ref(false)
const adjustmentForm = ref<CreateInventoryAdjustmentRequestDto>({
  productoId: '',
  almacenId: '',
  tipoAjuste: 1,
  cantidad: 0,
  costoUnitario: 0,
  motivo: '',
  observacion: ''
})

const movementTypes = [
  { label: 'Entrada de Ajuste', value: 3 },
  { label: 'Salida de Ajuste', value: 4 }
]

const loadWarehouses = async () => {
  try {
    const res = await warehouseService.getPaged({ pageSize: 100 })
    warehouses.value = res.items
  } catch (error) {
    console.error('Error cargando almacenes', error)
  }
}

const loadCategories = async () => {
  try {
    const res = await categoryService.getPaged({ pageSize: 100 })
    categories.value = res.items
  } catch (error) {
    console.error('Error cargando categorías', error)
  }
}

const loadProducts = async () => {
  try {
    const res = await productService.getPaged({ pageSize: 100 })
    products.value = res.items
  } catch (error) {
    console.error('Error cargando productos', error)
  }
}

const loadStocks = async () => {
  loadingStock.value = true
  try {
    const res = await inventoryService.getStockPaged({
      page: stockPage.value,
      pageSize: 10,
      search: stockFilters.value.search || undefined,
      almacenId: stockFilters.value.almacenId || undefined,
      categoriaProductoId: stockFilters.value.categoriaProductoId || undefined,
      soloConStock: stockFilters.value.soloConStock || undefined,
      bajoMinimo: stockFilters.value.bajoMinimo || undefined
    })
    stocks.value = res.items
    totalStockRecords.value = res.totalItems
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las existencias', life: 3000 })
  } finally {
    loadingStock.value = false
  }
}

const loadMovements = async () => {
  loadingMovements.value = true
  try {
    const res = await inventoryService.getMovementsPaged({
      page: movementPage.value,
      pageSize: 10,
      search: movementFilters.value.search || undefined,
      almacenId: movementFilters.value.almacenId || undefined,
      tipoMovimiento: movementFilters.value.tipoMovimiento || undefined,
      desdeUtc: movementFilters.value.desdeUtc ? movementFilters.value.desdeUtc.toISOString() : undefined,
      hastaUtc: movementFilters.value.hastaUtc ? movementFilters.value.hastaUtc.toISOString() : undefined
    })
    movements.value = res.items
    totalMovementRecords.value = res.totalItems
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los movimientos', life: 3000 })
  } finally {
    loadingMovements.value = false
  }
}

const onStockPage = (event: any) => {
  stockPage.value = event.page + 1
  loadStocks()
}

const onMovementPage = (event: any) => {
  movementPage.value = event.page + 1
  loadMovements()
}

const openAdjustmentDialog = () => {
  adjustmentForm.value = {
    productoId: '',
    almacenId: '',
    tipoAjuste: 1, // 1: Positivo (Entrada), 2: Negativo (Salida)
    cantidad: 1,
    costoUnitario: 0,
    motivo: '',
    observacion: ''
  }
  showAdjustmentDialog.value = true
}

const saveAdjustment = async () => {
  if (!adjustmentForm.value.productoId || !adjustmentForm.value.almacenId || !adjustmentForm.value.cantidad || !adjustmentForm.value.motivo) {
    toast.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor complete todos los campos requeridos', life: 3000 })
    return
  }

  loadingAdjustment.value = true
  try {
    await inventoryService.createAdjustment(adjustmentForm.value)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Ajuste de inventario creado correctamente', life: 3000 })
    showAdjustmentDialog.value = false
    loadStocks()
    loadMovements()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Hubo un problema al crear el ajuste', life: 3000 })
  } finally {
    loadingAdjustment.value = false
  }
}

const getNatureTagSeverity = (naturaleza: number) => {
  return naturaleza === 1 ? 'success' : 'danger'
}

const getNatureLabel = (naturaleza: number) => {
  return naturaleza === 1 ? 'Entrada' : 'Salida'
}

onMounted(() => {
  loadWarehouses()
  loadCategories()
  loadProducts()
  loadStocks()
  loadMovements()
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-xl font-serif font-bold tracking-wide text-slate-50 sm:text-2xl">Gestión de Inventario</h1>
        <p class="text-sm text-slate-400 mt-1">Controla existencias, movimientos y realiza ajustes de inventario</p>
      </div>
      <Button label="Ajuste Manual" icon="pi pi-plus" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="openAdjustmentDialog" />
    </div>

    <div class="rounded-lg border border-slate-700 bg-slate-800 p-5 shadow-lg shadow-black/30">
      <Tabs value="0">
        <TabList>
          <Tab value="0">Existencias</Tab>
          <Tab value="1">Movimientos</Tab>
        </TabList>
        <TabPanels>
          <TabPanel value="0">
            <!-- Stock Filters -->
            <div class="flex flex-wrap items-center gap-4 mb-4">
              <span class="p-input-icon-left flex-1 min-w-[200px]">
                <i class="pi pi-search" />
                <InputText v-model="stockFilters.search" placeholder="Buscar producto..." class="w-full" @keyup.enter="loadStocks" />
              </span>
              <Dropdown v-model="stockFilters.almacenId" :options="warehouses" optionLabel="nombre" optionValue="id" placeholder="Almacén" class="w-full md:w-52" showClear @change="loadStocks" />
              <Dropdown v-model="stockFilters.categoriaProductoId" :options="categories" optionLabel="nombre" optionValue="id" placeholder="Categoría" class="w-full md:w-52" showClear @change="loadStocks" />
              <div class="flex items-center gap-2">
                <Checkbox v-model="stockFilters.soloConStock" inputId="soloConStock" :binary="true" @change="loadStocks" />
                <label for="soloConStock" class="text-sm text-slate-300 font-medium">Solo con stock</label>
              </div>
              <div class="flex items-center gap-2">
                <Checkbox v-model="stockFilters.bajoMinimo" inputId="bajoMinimo" :binary="true" @change="loadStocks" />
                <label for="bajoMinimo" class="text-sm text-slate-300 font-medium">Bajo mínimo</label>
              </div>
            </div>

            <!-- Stock Table -->
            <DataTable :value="stocks" :loading="loadingStock" lazy :totalRecords="totalStockRecords" :paginator="true" :rows="10" @page="onStockPage" stripedRows responsiveLayout="scroll">
              <template #empty>No hay existencias encontradas.</template>
              <Column field="productoCodigo" header="Cód."></Column>
              <Column field="productoNombre" header="Producto"></Column>
              <Column field="almacenNombre" header="Almacén"></Column>
              <Column field="cantidad" header="Stock"></Column>
              <Column field="cantidadDisponible" header="Disponible"></Column>
              <Column header="Estado">
                <template #body="slotProps">
                  <Tag v-if="slotProps.data.bajoMinimo" severity="warning" value="Bajo Mínimo" />
                  <Tag v-else-if="slotProps.data.cantidad === 0" severity="danger" value="Sin Stock" />
                  <Tag v-else severity="success" value="Normal" />
                </template>
              </Column>
            </DataTable>
          </TabPanel>
          <TabPanel value="1">
            <!-- Movement Filters -->
            <div class="flex flex-wrap items-center gap-4 mb-4">
              <span class="p-input-icon-left flex-1 min-w-[200px]">
                <i class="pi pi-search" />
                <InputText v-model="movementFilters.search" placeholder="Buscar..." class="w-full" @keyup.enter="loadMovements" />
              </span>
              <Dropdown v-model="movementFilters.almacenId" :options="warehouses" optionLabel="nombre" optionValue="id" placeholder="Almacén" class="w-full md:w-56" showClear @change="loadMovements" />
              <Calendar v-model="movementFilters.desdeUtc" placeholder="Desde" class="w-full md:w-44" showIcon @date-select="loadMovements" />
              <Calendar v-model="movementFilters.hastaUtc" placeholder="Hasta" class="w-full md:w-44" showIcon @date-select="loadMovements" />
            </div>

            <!-- Movements Table -->
            <DataTable :value="movements" :loading="loadingMovements" lazy :totalRecords="totalMovementRecords" :paginator="true" :rows="10" @page="onMovementPage" stripedRows responsiveLayout="scroll">
              <template #empty>No hay movimientos encontrados.</template>
              <Column field="fechaMovimientoUtc" header="Fecha">
                <template #body="slotProps">
                  {{ new Date(slotProps.data.fechaMovimientoUtc).toLocaleDateString() }}
                </template>
              </Column>
              <Column field="productoNombre" header="Producto"></Column>
              <Column field="almacenNombre" header="Almacén"></Column>
              <Column header="Naturaleza">
                <template #body="slotProps">
                  <Tag :severity="getNatureTagSeverity(slotProps.data.naturaleza)" :value="getNatureLabel(slotProps.data.naturaleza)" />
                </template>
              </Column>
              <Column field="cantidad" header="Cantidad"></Column>
              <Column field="motivo" header="Motivo"></Column>
            </DataTable>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </div>

    <!-- Manual Adjustment Dialog -->
    <Dialog v-model:visible="showAdjustmentDialog" header="Ajuste Manual de Inventario" :modal="true" class="w-full max-w-2xl">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Producto *</label>
          <Dropdown v-model="adjustmentForm.productoId" :options="products" optionLabel="nombre" optionValue="id" placeholder="Seleccione un producto" filter class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Almacén *</label>
          <Dropdown v-model="adjustmentForm.almacenId" :options="warehouses" optionLabel="nombre" optionValue="id" placeholder="Seleccione un almacén" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Tipo de Ajuste *</label>
          <Dropdown v-model="adjustmentForm.tipoAjuste" :options="[{label: 'Positivo (+)', value: 1}, {label: 'Negativo (-)', value: 2}]" optionLabel="label" optionValue="value" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Cantidad *</label>
          <InputNumber v-model="adjustmentForm.cantidad" inputId="minmax-buttons" mode="decimal" showButtons :min="1" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Costo Unitario</label>
          <InputNumber v-model="adjustmentForm.costoUnitario" mode="currency" currency="USD" locale="en-US" class="w-full" />
        </div>
        <div class="flex flex-col gap-2">
          <label class="font-medium text-gray-700">Motivo *</label>
          <InputText v-model="adjustmentForm.motivo" placeholder="Ej. Inventario inicial, merma..." class="w-full" />
        </div>
        <div class="flex flex-col gap-2 md:col-span-2">
          <label class="font-medium text-gray-700">Notas</label>
          <Textarea v-model="adjustmentForm.observacion" rows="3" class="w-full" />
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="showAdjustmentDialog = false" />
        <Button label="Guardar Ajuste" icon="pi pi-check" :loading="loadingAdjustment" @click="saveAdjustment" />
      </template>
    </Dialog>
  </div>
</template>
