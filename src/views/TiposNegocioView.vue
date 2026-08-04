<template>
  <div class="flex flex-col gap-6 p-6">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Tipos de Negocio</h1>
        <p class="text-gray-500 mt-1">Configuración global de la plataforma</p>
      </div>
      <Button label="Crear Tipo de Negocio" icon="pi pi-plus" @click="openDialog" />
    </div>

    <!-- Data Table -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <DataTable
        :value="businessTypes"
        :loading="loading"
        paginator
        :rows="10"
        dataKey="id"
        :filters="filters"
        filterDisplay="menu"
        emptyMessage="No se encontraron tipos de negocio."
        responsiveLayout="scroll"
      >
        <template #header>
          <div class="flex justify-end p-2">
            <span class="p-input-icon-left w-full sm:w-auto">
              <i class="pi pi-search" />
              <InputText v-model="filters['global'].value" placeholder="Buscar..." class="w-full sm:w-80" />
            </span>
          </div>
        </template>

        <Column field="codigo" header="Código" sortable>
          <template #body="{ data }">
            <span class="font-mono text-sm px-2 py-1 bg-gray-100 rounded text-gray-700">{{ data.codigo }}</span>
          </template>
        </Column>

        <Column field="nombre" header="Nombre" sortable></Column>
        <Column field="descripcion" header="Descripción"></Column>

        <Column field="companyCount" header="Empresas Asociadas" sortable>
          <template #body="{ data }">
            <Tag :value="data.companyCount || 0" severity="info" rounded />
          </template>
        </Column>

        <Column field="isActive" header="Estado">
          <template #body="{ data }">
            <Tag :value="data.isActive ? 'Activo' : 'Inactivo'" :severity="data.isActive ? 'success' : 'danger'" />
          </template>
        </Column>

        <Column header="Acciones" :exportable="false" style="min-width:8rem">
          <template #body="{ data }">
            <div class="flex gap-2">
              <Button icon="pi pi-pencil" text rounded v-tooltip.top="'Editar'" @click="editType(data)" />
              <Button :icon="data.isActive ? 'pi pi-ban' : 'pi pi-check'" text rounded 
                      :severity="data.isActive ? 'danger' : 'success'" 
                      v-tooltip.top="data.isActive ? 'Desactivar' : 'Activar'" 
                      @click="toggleStatus(data)" />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Create/Edit Dialog -->
    <Dialog v-model:visible="displayDialog" :header="editMode ? 'Editar Tipo de Negocio' : 'Crear Tipo de Negocio'" :modal="true" class="p-fluid w-full max-w-lg">
      <div class="flex flex-col gap-4 mt-2">
        <div class="field">
          <label for="codigo" class="font-medium text-gray-700">Código</label>
          <InputText id="codigo" v-model="form.codigo" autofocus :class="{'p-invalid': submitted && !form.codigo}" :disabled="editMode" />
          <small class="p-error text-red-500" v-if="submitted && !form.codigo">El código es requerido.</small>
        </div>
        <div class="field">
          <label for="nombre" class="font-medium text-gray-700">Nombre</label>
          <InputText id="nombre" v-model="form.nombre" :class="{'p-invalid': submitted && !form.nombre}" />
          <small class="p-error text-red-500" v-if="submitted && !form.nombre">El nombre es requerido.</small>
        </div>
        <div class="field">
          <label for="descripcion" class="font-medium text-gray-700">Descripción</label>
          <InputText id="descripcion" v-model="form.descripcion" />
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="hideDialog" />
        <Button label="Guardar" icon="pi pi-check" @click="saveType" :loading="saving" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { FilterMatchMode } from '@primevue/core/api';
import { useToast } from 'primevue/usetoast';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import Dialog from 'primevue/dialog';
// import { businessTypeService } from '@/services/businessTypeService';

const toast = useToast();

const businessTypes = ref<any[]>([]);
const loading = ref(false);
const saving = ref(false);
const displayDialog = ref(false);
const submitted = ref(false);
const editMode = ref(false);

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
});

const form = ref({
  id: '',
  codigo: '',
  nombre: '',
  descripcion: ''
});

const loadData = async () => {
  loading.value = true;
  try {
    // const res = await businessTypeService.getAll();
    // businessTypes.value = res.items;
    
    businessTypes.value = [
      { id: '1', codigo: 'RETAIL', nombre: 'Retail', descripcion: 'Venta al por menor', isActive: true, companyCount: 45 },
      { id: '2', codigo: 'SERVICES', nombre: 'Servicios', descripcion: 'Prestación de servicios', isActive: true, companyCount: 12 }
    ];
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los tipos de negocio.', life: 3000 });
  } finally {
    loading.value = false;
  }
};

const openDialog = () => {
  form.value = { id: '', codigo: '', nombre: '', descripcion: '' };
  editMode.value = false;
  submitted.value = false;
  displayDialog.value = true;
};

const editType = (item: any) => {
  form.value = { ...item };
  editMode.value = true;
  submitted.value = false;
  displayDialog.value = true;
};

const hideDialog = () => {
  displayDialog.value = false;
  submitted.value = false;
};

const saveType = async () => {
  submitted.value = true;
  if (!form.value.codigo || !form.value.nombre) return;
  
  saving.value = true;
  try {
    if (editMode.value) {
      // await businessTypeService.update(form.value.id, form.value);
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Tipo de negocio actualizado.', life: 3000 });
    } else {
      // await businessTypeService.create(form.value);
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Tipo de negocio creado.', life: 3000 });
    }
    hideDialog();
    await loadData();
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar el tipo de negocio.', life: 3000 });
  } finally {
    saving.value = false;
  }
};

const toggleStatus = async (item: any) => {
  try {
    // await businessTypeService.toggleStatus(item.id);
    item.isActive = !item.isActive;
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Estado actualizado.', life: 3000 });
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el estado.', life: 3000 });
  }
};

onMounted(() => {
  loadData();
});
</script>
