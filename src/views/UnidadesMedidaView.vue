<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import DataTable, { type DataTablePageEvent } from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Checkbox from 'primevue/checkbox'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import { measurementUnitService } from '@/services/measurementUnitService'
import type { MeasurementUnitDto, CreateMeasurementUnitRequestDto, UpdateMeasurementUnitRequestDto } from '@/types'

const toast = useToast()

const unidades = ref<MeasurementUnitDto[]>([])
const loading = ref(false)
const totalRecords = ref(0)
const query = ref({
  page: 1,
  pageSize: 10,
  search: '',
})

const dialogVisible = ref(false)
const dialogLoading = ref(false)
const isEdit = ref(false)
const currentId = ref<string>('')
const formData = ref({
  codigo: '',
  nombre: '',
  simbolo: '',
  permiteDecimales: false
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await measurementUnitService.getPaged(query.value)
    unidades.value = res.items
    totalRecords.value = res.totalItems
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las unidades de medida', life: 3000 })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

const onPage = (event: DataTablePageEvent) => {
  query.value.page = event.page + 1
  query.value.pageSize = event.rows
  loadData()
}

const openNew = () => {
  isEdit.value = false
  formData.value = { codigo: '', nombre: '', simbolo: '', permiteDecimales: false }
  dialogVisible.value = true
}

const openEdit = (data: MeasurementUnitDto) => {
  isEdit.value = true
  currentId.value = data.id
  formData.value = {
    codigo: data.codigo,
    nombre: data.nombre,
    simbolo: data.simbolo,
    permiteDecimales: data.permiteDecimales
  }
  dialogVisible.value = true
}

const save = async () => {
  dialogLoading.value = true
  try {
    if (isEdit.value) {
      await measurementUnitService.update(currentId.value, formData.value as UpdateMeasurementUnitRequestDto)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Unidad actualizada', life: 3000 })
    } else {
      await measurementUnitService.create(formData.value as CreateMeasurementUnitRequestDto)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Unidad creada', life: 3000 })
    }
    dialogVisible.value = false
    loadData()
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar la unidad', life: 3000 })
  } finally {
    dialogLoading.value = false
  }
}

const toggleStatus = async (data: MeasurementUnitDto) => {
  try {
    await measurementUnitService.changeStatus(data.id, { activo: !data.activo })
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
        <h1 class="text-2xl font-bold text-slate-900">Unidades de Medida</h1>
        <p class="text-xs text-slate-500">Administra las unidades de medida de tus productos</p>
      </div>
      <Button label="Nueva Unidad" icon="pi pi-plus" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="openNew" />
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex gap-3 mb-4">
        <div class="p-inputgroup flex-1">
          <span class="p-inputgroup-addon bg-slate-100 border-slate-300">
            <i class="pi pi-search text-slate-400" />
          </span>
          <InputText v-model="query.search" placeholder="Buscar..." class="text-sm" @keyup.enter="loadData" />
        </div>
        <Button icon="pi pi-search" @click="loadData" />
      </div>

      <DataTable
        :value="unidades"
        :loading="loading"
        lazy
        paginator
        :rows="query.pageSize"
        :totalRecords="totalRecords"
        @page="onPage"
        class="p-datatable-sm"
        responsiveLayout="scroll"
      >
        <template #empty>No se encontraron unidades de medida.</template>
        <Column field="codigo" header="Código"></Column>
        <Column field="nombre" header="Nombre"></Column>
        <Column field="simbolo" header="Símbolo"></Column>
        <Column header="Permite Decimales">
          <template #body="{ data }">
            <i :class="data.permiteDecimales ? 'pi pi-check text-green-500' : 'pi pi-times text-red-500'"></i>
          </template>
        </Column>
        <Column header="Estado">
          <template #body="{ data }">
            <Tag :value="data.isActiva ? 'Activa' : 'Inactiva'" :severity="data.isActiva ? 'success' : 'danger'" />
          </template>
        </Column>
        <Column header="Acciones">
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <Button icon="pi pi-pencil" severity="secondary" text rounded @click="openEdit(data)" />
              <Button :icon="data.isActiva ? 'pi pi-ban' : 'pi pi-check'" :severity="data.isActiva ? 'danger' : 'success'" text rounded @click="toggleStatus(data)" />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <Dialog v-model:visible="dialogVisible" :header="isEdit ? 'Editar Unidad' : 'Nueva Unidad'" modal class="w-full max-w-md">
      <div class="space-y-4 py-2">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Código</label>
          <InputText v-model="formData.codigo" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
          <InputText v-model="formData.nombre" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Símbolo</label>
          <InputText v-model="formData.simbolo" class="w-full" />
        </div>
        <div class="flex items-center gap-2 mt-4">
          <Checkbox v-model="formData.permiteDecimales" inputId="decimales" binary />
          <label for="decimales" class="text-sm font-medium text-slate-700">Permite Decimales</label>
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text @click="dialogVisible = false" />
        <Button :label="isEdit ? 'Guardar' : 'Crear'" :loading="dialogLoading" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="save" />
      </template>
    </Dialog>
  </div>
</template>
