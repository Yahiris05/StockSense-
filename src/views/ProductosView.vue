<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import DataTable, { type DataTablePageEvent } from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Dropdown from 'primevue/dropdown'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import { productService } from '@/services/productService'
import { categoryService } from '@/services/categoryService'
import { measurementUnitService } from '@/services/measurementUnitService'
import type { CompanyProductListItemDto, CreateCompanyProductRequestDto, UpdateCompanyProductRequestDto, CategoryDto, MeasurementUnitDto } from '@/types'

const toast = useToast()

const productos = ref<CompanyProductListItemDto[]>([])
const categorias = ref<CategoryDto[]>([])
const unidades = ref<MeasurementUnitDto[]>([])

const loading = ref(false)
const totalRecords = ref(0)
const query = ref({
  page: 1,
  limit: 10,
  searchTerm: '',
  categoriaProductoId: undefined as string | undefined
})

const dialogVisible = ref(false)
const dialogLoading = ref(false)
const isEdit = ref(false)
const currentId = ref<string>('')
const formData = ref({
  categoriaProductoId: '',
  unidadMedidaId: '',
  codigo: '',
  codigoBarras: '',
  nombre: '',
  descripcion: '',
  costo: 0,
  precioVenta: 0,
  stockMinimo: 0,
  stockMaximo: 0,
  puntoReorden: 0
})

const selectedRowVersion = ref('')

const loadDependencies = async () => {
  try {
    const [catRes, unitRes] = await Promise.all([
      categoryService.getPaged({ page: 1, pageSize: 100 }),
      measurementUnitService.getPaged({ page: 1, pageSize: 100 })
    ])
    categorias.value = catRes.items
    unidades.value = unitRes.items
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las dependencias', life: 3000 })
  }
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await productService.getPaged(query.value)
    productos.value = res.items
    totalRecords.value = res.totalItems
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los productos', life: 3000 })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDependencies()
  loadData()
})

const onPage = (event: DataTablePageEvent) => {
  query.value.page = event.page + 1
  query.value.limit = event.rows
  loadData()
}

const openNew = () => {
  isEdit.value = false
  formData.value = {
    categoriaProductoId: '', unidadMedidaId: '', codigo: '', codigoBarras: '',
    nombre: '', descripcion: '', costo: 0, precioVenta: 0,
    stockMinimo: 0, stockMaximo: 0, puntoReorden: 0
  }
  dialogVisible.value = true
}

const openEdit = (data: CompanyProductListItemDto) => {
  isEdit.value = true
  currentId.value = data.id
  selectedRowVersion.value = data.rowVersion || ''
  formData.value = {
    categoriaProductoId: data.categoriaProductoId,
    unidadMedidaId: data.unidadMedidaId,
    codigo: data.codigo,
    codigoBarras: data.codigoBarras || '',
    nombre: data.nombre,
    descripcion: '',
    costo: data.costo,
    precioVenta: data.precioVenta,
    stockMinimo: data.stockMinimo,
    stockMaximo: data.stockMaximo || 0,
    puntoReorden: data.puntoReorden || 0
  }
  dialogVisible.value = true
}

const save = async () => {
  dialogLoading.value = true
  try {
    if (isEdit.value) {
      await productService.update(currentId.value, {
        ...formData.value,
        rowVersion: selectedRowVersion.value
      } as UpdateCompanyProductRequestDto)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Producto actualizado', life: 3000 })
    } else {
      await productService.create(formData.value as CreateCompanyProductRequestDto)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Producto creado', life: 3000 })
    }
    dialogVisible.value = false
    loadData()
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar el producto', life: 3000 })
  } finally {
    dialogLoading.value = false
  }
}

const toggleStatus = async (data: CompanyProductListItemDto) => {
  try {
    await productService.changeStatus(data.id, { activo: !data.activo, rowVersion: data.rowVersion || '' })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Estado cambiado', life: 3000 })
    loadData()
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cambiar el estado', life: 3000 })
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Productos</h1>
        <p class="text-xs text-slate-500">Administra tu catálogo de productos</p>
      </div>
      <Button label="Nuevo Producto" icon="pi pi-plus" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="openNew" />
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <div class="p-inputgroup flex-1">
          <span class="p-inputgroup-addon bg-slate-100 border-slate-300">
            <i class="pi pi-search text-slate-400" />
          </span>
          <InputText v-model="query.searchTerm" placeholder="Buscar..." class="text-sm" @keyup.enter="loadData" />
        </div>
        <Dropdown v-model="query.categoriaProductoId" :options="categorias" optionLabel="nombre" optionValue="id" placeholder="Categoría" showClear @change="loadData" class="w-full sm:w-48 text-sm" />
        <Button icon="pi pi-search" @click="loadData" />
      </div>

      <DataTable
        :value="productos"
        :loading="loading"
        lazy
        paginator
        :rows="query.limit"
        :totalRecords="totalRecords"
        @page="onPage"
        class="p-datatable-sm"
        responsiveLayout="scroll"
      >
        <template #empty>No se encontraron productos.</template>
        <Column field="codigo" header="Código"></Column>
        <Column field="nombre" header="Nombre"></Column>
        <Column header="Categoría / Unidad">
          <template #body="{ data }">
            <div class="flex flex-col gap-1 text-xs">
              <span>{{ data.categoriaNombre }}</span>
              <span class="text-slate-500">{{ data.unidadMedidaNombre }}</span>
            </div>
          </template>
        </Column>
        <Column field="costo" header="Costo">
          <template #body="{ data }">
            {{ data.costo.toLocaleString('es-DO', { style: 'currency', currency: 'DOP' }) }}
          </template>
        </Column>
        <Column field="precioVenta" header="Precio Venta">
          <template #body="{ data }">
            {{ data.precioVenta.toLocaleString('es-DO', { style: 'currency', currency: 'DOP' }) }}
          </template>
        </Column>
        <Column header="Estado">
          <template #body="{ data }">
            <Tag :value="data.isActivo ? 'Activo' : 'Inactivo'" :severity="data.isActivo ? 'success' : 'danger'" />
          </template>
        </Column>
        <Column header="Acciones">
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <Button icon="pi pi-pencil" severity="secondary" text rounded @click="openEdit(data)" />
              <Button :icon="data.isActivo ? 'pi pi-ban' : 'pi pi-check'" :severity="data.isActivo ? 'danger' : 'success'" text rounded @click="toggleStatus(data)" />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <Dialog v-model:visible="dialogVisible" :header="isEdit ? 'Editar Producto' : 'Nuevo Producto'" modal class="w-full max-w-3xl">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Categoría</label>
          <Dropdown v-model="formData.categoriaProductoId" :options="categorias" optionLabel="nombre" optionValue="id" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Unidad de Medida</label>
          <Dropdown v-model="formData.unidadMedidaId" :options="unidades" optionLabel="nombre" optionValue="id" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Código</label>
          <InputText v-model="formData.codigo" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Código de Barras</label>
          <InputText v-model="formData.codigoBarras" class="w-full" />
        </div>
        <div class="sm:col-span-2">
          <label class="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
          <InputText v-model="formData.nombre" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Costo</label>
          <InputNumber v-model="formData.costo" mode="currency" currency="DOP" locale="es-DO" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Precio Venta</label>
          <InputNumber v-model="formData.precioVenta" mode="currency" currency="DOP" locale="es-DO" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Stock Mínimo</label>
          <InputNumber v-model="formData.stockMinimo" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Stock Máximo</label>
          <InputNumber v-model="formData.stockMaximo" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Punto de Reorden</label>
          <InputNumber v-model="formData.puntoReorden" class="w-full" />
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text @click="dialogVisible = false" />
        <Button :label="isEdit ? 'Guardar' : 'Crear'" :loading="dialogLoading" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="save" />
      </template>
    </Dialog>
  </div>
</template>
