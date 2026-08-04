<template>
  <div class="flex flex-col gap-6 p-6">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Roles de Plataforma</h1>
        <p class="text-gray-500 mt-1">Gestión de roles y permisos globales del sistema</p>
      </div>
      <Button label="Crear Rol" icon="pi pi-plus" @click="openDialog" />
    </div>

    <!-- Data Table -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <DataTable
        :value="roles"
        :loading="loading"
        paginator
        :rows="10"
        dataKey="id"
        emptyMessage="No se encontraron roles de plataforma."
        responsiveLayout="scroll"
      >
        <Column field="codigo" header="Código" sortable>
          <template #body="{ data }">
            <span class="font-mono text-sm px-2 py-1 bg-gray-100 rounded text-gray-700">{{ data.codigo }}</span>
          </template>
        </Column>

        <Column field="nombre" header="Nombre" sortable>
          <template #body="{ data }">
            <span class="font-medium text-gray-900">{{ data.nombre }}</span>
            <Tag v-if="data.isSystem" value="Sistema" severity="info" class="ml-2" />
          </template>
        </Column>

        <Column field="descripcion" header="Descripción"></Column>

        <Column field="userCount" header="Usuarios" sortable>
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <i class="pi pi-users text-gray-400"></i>
              <span>{{ data.userCount || 0 }}</span>
            </div>
          </template>
        </Column>
        
        <Column field="permissionCount" header="Permisos" sortable>
          <template #body="{ data }">
            <Tag :value="data.permissionCount || 0" severity="secondary" rounded />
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
              <Button icon="pi pi-pencil" text rounded v-tooltip.top="'Editar'" @click="editRole(data)" :disabled="data.isSystem" />
              <Button icon="pi pi-shield" text rounded v-tooltip.top="'Permisos'" @click="openPermissionsDialog(data)" :disabled="data.isSystem" />
              <Button :icon="data.isActive ? 'pi pi-ban' : 'pi pi-check'" text rounded 
                      :severity="data.isActive ? 'danger' : 'success'" 
                      v-tooltip.top="data.isActive ? 'Desactivar' : 'Activar'" 
                      @click="toggleStatus(data)"
                      :disabled="data.isSystem" />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Create/Edit Dialog -->
    <Dialog v-model:visible="displayDialog" :header="editMode ? 'Editar Rol' : 'Crear Rol'" :modal="true" class="p-fluid w-full max-w-lg">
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
        <Button label="Guardar" icon="pi pi-check" @click="saveRole" :loading="saving" />
      </template>
    </Dialog>

    <!-- Assign Permissions Dialog -->
    <Dialog v-model:visible="displayPermissionsDialog" header="Permisos de Plataforma" :modal="true" class="p-fluid w-full max-w-4xl" maximizable>
      <div v-if="selectedRole" class="mt-2">
        <p class="mb-4">Configurando permisos para el rol: <strong>{{ selectedRole.nombre }}</strong></p>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="(permisos, modulo) in groupedPermissions" :key="modulo" class="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <h3 class="font-bold text-gray-800 mb-3 border-b pb-2 capitalize">{{ modulo }}</h3>
            <div class="flex flex-col gap-2">
              <div v-for="permiso in permisos" :key="permiso.id" class="flex items-start gap-2">
                <Checkbox v-model="selectedPermissions" :inputId="permiso.id" :value="permiso.id" />
                <div>
                  <label :for="permiso.id" class="text-sm font-medium text-gray-700 cursor-pointer">{{ permiso.nombre }}</label>
                  <p class="text-xs text-gray-500">{{ permiso.descripcion }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="displayPermissionsDialog = false" />
        <Button label="Guardar Permisos" icon="pi pi-check" @click="savePermissions" :loading="saving" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useToast } from 'primevue/usetoast';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Tag from 'primevue/tag';
import Dialog from 'primevue/dialog';
import Checkbox from 'primevue/checkbox';
// import { platformRoleService } from '@/services/platformRoleService';

const toast = useToast();

const roles = ref<any[]>([]);
const allPermissions = ref<any[]>([]);
const loading = ref(false);
const saving = ref(false);
const displayDialog = ref(false);
const displayPermissionsDialog = ref(false);
const submitted = ref(false);
const editMode = ref(false);
const selectedRole = ref<any>(null);
const selectedPermissions = ref<string[]>([]);

const form = ref({
  id: '',
  codigo: '',
  nombre: '',
  descripcion: ''
});

const groupedPermissions = computed(() => {
  const groups: Record<string, any[]> = {};
  allPermissions.value.forEach(p => {
    if (!groups[p.modulo]) {
      groups[p.modulo] = [];
    }
    groups[p.modulo].push(p);
  });
  return groups;
});

const loadData = async () => {
  loading.value = true;
  try {
    // const res = await platformRoleService.getAll();
    // roles.value = res.items;
    
    // const permRes = await platformRoleService.getAllPermissions();
    // allPermissions.value = permRes.items;
    
    roles.value = [
      { id: '1', codigo: 'SUPER_ADMIN', nombre: 'Super Administrador', descripcion: 'Acceso total a la plataforma', isSystem: true, isActive: true, userCount: 3, permissionCount: 150 },
      { id: '2', codigo: 'SOPORTE', nombre: 'Soporte Técnico', descripcion: 'Atención al cliente', isSystem: false, isActive: true, userCount: 8, permissionCount: 45 }
    ];
    
    allPermissions.value = [
      { id: 'p1', modulo: 'Empresas', nombre: 'Ver Empresas', descripcion: 'Permite ver el listado de empresas' },
      { id: 'p2', modulo: 'Empresas', nombre: 'Bloquear Empresa', descripcion: 'Permite suspender una empresa' },
      { id: 'p3', modulo: 'Facturación', nombre: 'Ver Facturas', descripcion: 'Permite ver cobros de la plataforma' }
    ];
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los roles.', life: 3000 });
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

const editRole = (role: any) => {
  form.value = { ...role };
  editMode.value = true;
  submitted.value = false;
  displayDialog.value = true;
};

const hideDialog = () => {
  displayDialog.value = false;
  submitted.value = false;
};

const saveRole = async () => {
  submitted.value = true;
  if (!form.value.codigo || !form.value.nombre) return;
  
  saving.value = true;
  try {
    if (editMode.value) {
      // await platformRoleService.update(form.value.id, form.value);
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Rol actualizado.', life: 3000 });
    } else {
      // await platformRoleService.create(form.value);
      toast.add({ severity: 'success', summary: 'Éxito', detail: 'Rol creado.', life: 3000 });
    }
    hideDialog();
    await loadData();
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar el rol.', life: 3000 });
  } finally {
    saving.value = false;
  }
};

const toggleStatus = async (role: any) => {
  try {
    // await platformRoleService.toggleStatus(role.id);
    role.isActive = !role.isActive;
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Estado actualizado.', life: 3000 });
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el estado.', life: 3000 });
  }
};

const openPermissionsDialog = async (role: any) => {
  selectedRole.value = role;
  saving.value = true;
  try {
    // const res = await platformRoleService.getRolePermissions(role.id);
    // selectedPermissions.value = res.map((p: any) => p.id);
    selectedPermissions.value = ['p1']; // mock
    displayPermissionsDialog.value = true;
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los permisos del rol.', life: 3000 });
  } finally {
    saving.value = false;
  }
};

const savePermissions = async () => {
  saving.value = true;
  try {
    // await platformRoleService.assignPermissions(selectedRole.value.id, selectedPermissions.value);
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Permisos actualizados correctamente.', life: 3000 });
    displayPermissionsDialog.value = false;
    await loadData();
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron actualizar los permisos.', life: 3000 });
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>
