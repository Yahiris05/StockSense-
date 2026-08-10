<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import DataTable, { type DataTablePageEvent } from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import { supplierService } from '@/services/supplierService'
import type { CompanySupplierListItemDto, CreateCompanySupplierRequestDto, UpdateCompanySupplierRequestDto } from '@/types'

const toast = useToast()

const proveedores = ref<CompanySupplierListItemDto[]>([])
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
  rnc: '',
  correo: '',
  telefono: '',
  direccion: '',
  nombreContacto: '',
  telefonoContacto: '',
  correoContacto: ''
})

const selectedRowVersion = ref('')

const loadData = async () => {
  loading.value = true
  try {
    const res = await supplierService.getPaged(query.value)
    proveedores.value = res.items
    totalRecords.value = res.totalItems
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los proveedores', life: 3000 })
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
  formData.value = {
    codigo: '', nombre: '', rnc: '', correo: '', telefono: '', direccion: '',
    nombreContacto: '', telefonoContacto: '', correoContacto: ''
  }
  dialogVisible.value = true
}

const openEdit = async (data: CompanySupplierListItemDto) => {
  isEdit.value = true
  currentId.value = data.id
  selectedRowVersion.value = data.rowVersion || ''
  dialogVisible.value = true
  
  try {
    const detalle = await supplierService.getById(data.id)
    formData.value = {
      codigo: detalle.codigo,
      nombre: detalle.nombre,
      rnc: detalle.rnc || '',
      correo: detalle.correo || '',
      telefono: detalle.telefono || '',
      direccion: detalle.direccion || '',
      nombreContacto: detalle.nombreContacto || '',
      telefonoContacto: detalle.telefonoContacto || '',
      correoContacto: detalle.correoContacto || ''
    }
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el detalle del proveedor', life: 3000 })
    dialogVisible.value = false
  }
}

const save = async () => {
  dialogLoading.value = true
  try {
    if (isEdit.value) {
      await supplierService.update(currentId.value, {
        ...formData.value,
        rowVersion: selectedRowVersion.value
      } as UpdateCompanySupplierRequestDto)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Proveedor actualizado', life: 3000 })
    } else {
      await supplierService.create(formData.value as CreateCompanySupplierRequestDto)
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Proveedor creado', life: 3000 })
    }
    dialogVisible.value = false
    loadData()
  } catch (err: any) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar el proveedor', life: 3000 })
  } finally {
    dialogLoading.value = false
  }
}

const toggleStatus = async (data: CompanySupplierListItemDto) => {
  try {
    await supplierService.changeStatus(data.id, { activo: !data.activo, rowVersion: data.rowVersion || '' })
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
        <h1 class="text-2xl font-bold text-slate-900">Proveedores</h1>
        <p class="text-xs text-slate-500">Administra el listado de proveedores</p>
      </div>
      <Button label="Nuevo Proveedor" icon="pi pi-plus" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="openNew" />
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
        :value="proveedores"
        :loading="loading"
        lazy
        paginator
        :rows="query.pageSize"
        :totalRecords="totalRecords"
        @page="onPage"
        class="p-datatable-sm"
        responsiveLayout="scroll"
      >
        <template #empty>No se encontraron proveedores.</template>
        <Column field="codigo" header="Código"></Column>
        <Column field="nombre" header="Nombre"></Column>
        <Column field="rnc" header="RNC"></Column>
        <Column header="Contacto">
          <template #body="{ data }">
            <div class="text-xs">
              <div v-if="data.telefono">{{ data.telefono }}</div>
              <div v-if="data.correo">{{ data.correo }}</div>
            </div>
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

    <Dialog v-model:visible="dialogVisible" :header="isEdit ? 'Editar Proveedor' : 'Nuevo Proveedor'" modal class="w-full max-w-2xl">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Código</label>
          <InputText v-model="formData.codigo" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
          <InputText v-model="formData.nombre" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">RNC</label>
          <InputText v-model="formData.rnc" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Correo Electrónico</label>
          <InputText v-model="formData.correo" type="email" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Teléfono</label>
          <InputText v-model="formData.telefono" class="w-full" />
        </div>
        <div class="sm:col-span-2">
          <label class="block text-sm font-medium text-slate-700 mb-1">Dirección</label>
          <InputText v-model="formData.direccion" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Nombre Contacto</label>
          <InputText v-model="formData.nombreContacto" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Teléfono Contacto</label>
          <InputText v-model="formData.telefonoContacto" class="w-full" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Correo Contacto</label>
          <InputText v-model="formData.correoContacto" type="email" class="w-full" />
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" text @click="dialogVisible = false" />
        <Button :label="isEdit ? 'Guardar' : 'Crear'" :loading="dialogLoading" class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none font-semibold rounded-md shadow-lg shadow-black/20" @click="save" />
      </template>
    </Dialog>
  </div>
</template>
