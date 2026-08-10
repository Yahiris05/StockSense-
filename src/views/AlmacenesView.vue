<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import DataTable, { type DataTablePageEvent } from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import { warehouseService } from '@/services/warehouseService'
import type { CompanyWarehouseListItemDto, CreateCompanyWarehouseRequestDto, UpdateCompanyWarehouseRequestDto } from '@/types'

const toast = useToast()

const almacenes = ref<CompanyWarehouseListItemDto[]>([])
const loading = ref(false)
const totalRecords = ref(0)
const query = ref({
  page: 1,
  limit: 10,
  searchTerm: '',
})

const dialogVisible = ref(false)
const dialogLoading = ref(false)
const isEdit = ref(false)
const currentId = ref<string>('')
const formData = ref({
  codigo: '',
  nombre: '',
  descripcion: '',
  direccion: '',
  provincia: '',
  municipio: ''
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await warehouseService.getPaged(query.value)
    almacenes.value = res.items
    totalRecords.value = res.totalItems
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los almacenes', life: 3000 })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

const onPage = (event: DataTablePageEvent) => {
  query.value.page = event.page + 1
  query.value.limit = event.rows
  loadData()
}

const openNew = () => {
  isEdit.value = false
  formData.value = { codigo: '', nombre: '', descripcion: '', direccion: '', provincia: '', municipio: '' }
  dialogVisible.value = true
}

const selectedRowVersion = ref('')

const openEdit = async (data: CompanyWarehouseListItemDto) => {
  isEdit.value = true
  currentId.value = data.id
  selectedRowVersion.value = data.rowVersion || ''
  dialogVisible.value = true
  
  try {
    const detalle = await warehouseService.getById(data.id)
    formData.value = {
      codigo: detalle.codigo,
      nombre: detalle.nombre,
      descripcion: detalle.descripcion || '',
      direccion: detalle.direccion || '',
      provincia: detalle.provincia || '',
      municipio: detalle.municipio || ''
    }
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el detalle del almacén', life: 3000 })
    dialogVisible.value = false
  }
}

const save = async () => {
  dialogLoading.value = true
  try {
    if (isEdit.value) {
      await warehouseService.update(currentId.value, {
        ...formData.value,
        rowVersion: selectedRowVersion.value
      } as UpdateCompanyWarehouseRequestDto)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Almacén actualizado', life: 3000 })
    } else {
      await warehouseService.create(formData.value as CreateCompanyWarehouseRequestDto)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Almacén creado', life: 3000 })
    }
    dialogVisible.value = false
    loadData()
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar el almacén', life: 3000 })
  } finally {
    dialogLoading.value = false
  }
}

const toggleStatus = async (data: CompanyWarehouseListItemDto) => {
  try {
    await warehouseService.changeStatus(data.id, { activo: !data.activo, rowVersion: data.rowVersion || '' })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Estado cambiado', life: 3000 })
    loadData()
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cambiar el estado', life: 3000 })
  }
}

const setPrimary = async (data: CompanyWarehouseListItemDto) => {
  try {
    await warehouseService.setPrimary(data.id, { rowVersion: data.rowVersion || '' })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Almacén marcado como principal', life: 3000 })
    loadData()
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar', life: 3000 })
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Almacenes</h1>
        <p class="text-xs text-slate-500">Administra los almacenes de la empresa</p>
      </div>
      <Button label="Nuevo Almacén" icon="pi pi-plus" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="openNew" />
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex gap-3 mb-4">
        <div class="p-inputgroup flex-1">
          <span class="p-inputgroup-addon bg-slate-100 border-slate-300">
            <i class="pi pi-search text-slate-400" />
          </span>
          <InputText v-model="query.searchTerm" placeholder="Buscar..." class="text-sm" @keyup.enter="loadData" />
        </div>
        <Button icon="pi pi-search" @click="loadData" />
      </div>

      <DataTable
        :value="almacenes"
        :loading="loading"
        lazy
        paginator
        :rows="query.limit"
        :totalRecords="totalRecords"
        @page="onPage"
        class="p-datatable-sm"
        responsiveLayout="scroll"
      >
        <template #empty>No se encontraron almacenes.</template>
        <Column field="codigo" header="Código"></Column>
        <Column field="nombre" header="Nombre">
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <span>{{ data.nombre }}</span>
              <Tag v-if="data.isPrincipal" value="Principal" severity="info" />
            </div>
          </template>
        </Column>
        <Column field="direccion" header="Dirección"></Column>
        <Column header="Estado">
          <template #body="{ data }">
            <Tag :value="data.isActivo ? 'Activo' : 'Inactivo'" :severity="data.isActivo ? 'success' : 'danger'" />
          </template>
        </Column>
        <Column header="Acciones">
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <Button v-if="!data.isPrincipal && data.isActivo" icon="pi pi-star" severity="info" text rounded @click="setPrimary(data)" title="Hacer principal" />
              <Button icon="pi pi-pencil" severity="secondary" text rounded @click="openEdit(data)" />
              <Button :icon="data.isActivo ? 'pi pi-ban' : 'pi pi-check'" :severity="data.isActivo ? 'danger' : 'success'" text rounded @click="toggleStatus(data)" />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <Dialog v-model:visible="dialogVisible" :header="isEdit ? 'Editar Almacén' : 'Nuevo Almacén'" modal class="w-full max-w-lg">
      <div class="space-y-4 py-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Código</label>
            <InputText v-model="formData.codigo" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
            <InputText v-model="formData.nombre" class="w-full" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
          <Textarea v-model="formData.descripcion" rows="2" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Dirección</label>
          <InputText v-model="formData.direccion" class="w-full" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Provincia</label>
            <InputText v-model="formData.provincia" class="w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Municipio</label>
            <InputText v-model="formData.municipio" class="w-full" />
          </div>
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text @click="dialogVisible = false" />
        <Button :label="isEdit ? 'Guardar' : 'Crear'" :loading="dialogLoading" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="save" />
      </template>
    </Dialog>
  </div>
</template>
