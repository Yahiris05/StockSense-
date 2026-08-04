<template>
  <div class="flex flex-col gap-6 p-6">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Usuarios de la Empresa</h1>
        <p class="text-gray-500 mt-1">Gestiona los miembros del equipo y sus accesos</p>
      </div>
      <Button label="Invitar Usuario" icon="pi pi-plus" @click="openDialog" />
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <DataTable
        :value="users"
        :loading="loading"
        paginator
        :rows="10"
        dataKey="id"
        :filters="filters"
        filterDisplay="menu"
        emptyMessage="No se encontraron usuarios."
        responsiveLayout="scroll"
      >
        <template #header>
          <div class="flex justify-end p-2">
            <span class="p-input-icon-left w-full sm:w-auto">
              <i class="pi pi-search" />
              <InputText v-model="filters['global'].value" placeholder="Buscar usuarios..." class="w-full sm:w-80" />
            </span>
          </div>
        </template>

        <Column field="nombre" header="Usuario" sortable>
          <template #body="{ data }">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                {{ data.nombre.charAt(0) }}{{ data.apellido?.charAt(0) || '' }}
              </div>
              <div>
                <p class="font-medium text-gray-900">{{ data.nombre }} {{ data.apellido }}</p>
                <p class="text-sm text-gray-500">{{ data.correo }}</p>
                <p class="text-xs text-gray-400">@{{ data.nombreUsuario }}</p>
              </div>
            </div>
          </template>
        </Column>

        <Column header="Roles">
          <template #body="{ data }">
            <div class="flex gap-1 flex-wrap">
              <Tag v-for="rol in data.roles" :key="rol.id" :value="rol.nombre" severity="info" rounded />
            </div>
          </template>
        </Column>

        <Column field="isOwner" header="Propietario">
          <template #body="{ data }">
            <Tag v-if="data.isOwner" value="Sí" severity="warning" />
            <span v-else class="text-gray-400">-</span>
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
              <Button icon="pi pi-shield" text rounded v-tooltip.top="'Asignar Roles'" @click="openRolesDialog(data)" />
              <Button :icon="data.isActive ? 'pi pi-ban' : 'pi pi-check'" text rounded 
                      :severity="data.isActive ? 'danger' : 'success'" 
                      v-tooltip.top="data.isActive ? 'Desactivar' : 'Activar'" 
                      @click="toggleStatus(data)" />
              <Button icon="pi pi-key" text rounded severity="warning" v-tooltip.top="'Forzar Cambio de Clave'" @click="forcePasswordChange(data)" />
              <Button icon="pi pi-power-off" text rounded severity="danger" v-tooltip.top="'Revocar Sesiones'" @click="revokeSessions(data)" />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Create User Dialog -->
    <Dialog v-model:visible="displayDialog" header="Invitar Usuario" :modal="true" class="p-fluid w-full max-w-lg">
      <div class="flex flex-col gap-4 mt-2">
        <div class="field">
          <label for="correo" class="font-medium text-gray-700">Correo Electrónico</label>
          <InputText id="correo" v-model="form.correo" autofocus :class="{'p-invalid': submitted && !form.correo}" />
          <small class="p-error text-red-500" v-if="submitted && !form.correo">El correo es requerido.</small>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="field">
            <label for="nombre" class="font-medium text-gray-700">Nombre</label>
            <InputText id="nombre" v-model="form.nombre" :class="{'p-invalid': submitted && !form.nombre}" />
            <small class="p-error text-red-500" v-if="submitted && !form.nombre">El nombre es requerido.</small>
          </div>
          <div class="field">
            <label for="apellido" class="font-medium text-gray-700">Apellido</label>
            <InputText id="apellido" v-model="form.apellido" />
          </div>
        </div>
        <div class="field">
          <label for="nombreUsuario" class="font-medium text-gray-700">Nombre de Usuario</label>
          <InputText id="nombreUsuario" v-model="form.nombreUsuario" :class="{'p-invalid': submitted && !form.nombreUsuario}" />
          <small class="p-error text-red-500" v-if="submitted && !form.nombreUsuario">El nombre de usuario es requerido.</small>
        </div>
        <div class="field">
          <label for="password" class="font-medium text-gray-700">Contraseña Temporal</label>
          <InputText id="password" type="password" v-model="form.passwordTemporal" :class="{'p-invalid': submitted && !form.passwordTemporal}" />
          <small class="p-error text-red-500" v-if="submitted && !form.passwordTemporal">La contraseña es requerida.</small>
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="hideDialog" />
        <Button label="Invitar" icon="pi pi-check" @click="saveUser" :loading="saving" />
      </template>
    </Dialog>
    
    <!-- Assign Roles Dialog -->
    <Dialog v-model:visible="displayRolesDialog" header="Asignar Roles" :modal="true" class="p-fluid w-full max-w-md">
      <div class="flex flex-col gap-4 mt-2">
        <p class="text-sm text-gray-600 mb-2">Seleccione los roles para el usuario <strong>{{ selectedUser?.nombre }}</strong>:</p>
        <div v-for="rol in availableRoles" :key="rol.id" class="flex items-center gap-2">
          <Checkbox v-model="selectedRoles" :inputId="rol.id" :value="rol.id" />
          <label :for="rol.id" class="cursor-pointer">{{ rol.nombre }}</label>
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="displayRolesDialog = false" />
        <Button label="Guardar" icon="pi pi-check" @click="saveRoles" :loading="saving" />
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
import Checkbox from 'primevue/checkbox';
// import { companyUserService } from '@/services/companyUserService';
// import { companyRoleService } from '@/services/companyRoleService';
// import type { UserDto } from '@/types';

const toast = useToast();

const users = ref<any[]>([]);
const availableRoles = ref<any[]>([]);
const loading = ref(false);
const saving = ref(false);
const displayDialog = ref(false);
const displayRolesDialog = ref(false);
const submitted = ref(false);
const selectedUser = ref<any>(null);
const selectedRoles = ref<string[]>([]);

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
});

const form = ref({
  correo: '',
  nombre: '',
  apellido: '',
  nombreUsuario: '',
  passwordTemporal: '',
  rolIds: [] as string[]
});

const loadData = async () => {
  loading.value = true;
  try {
    // const res = await companyUserService.getAll();
    // users.value = res.items;
    
    // const rolesRes = await companyRoleService.getAll();
    // availableRoles.value = rolesRes.items;
    
    // Mock data fallback
    users.value = [
      { id: '1', nombre: 'Juan', apellido: 'Pérez', correo: 'juan@example.com', nombreUsuario: 'juanp', isActive: true, isOwner: true, roles: [{id: 'r1', nombre: 'Administrador'}] },
      { id: '2', nombre: 'María', apellido: 'Gómez', correo: 'maria@example.com', nombreUsuario: 'mariag', isActive: false, isOwner: false, roles: [{id: 'r2', nombre: 'Vendedor'}] }
    ];
    availableRoles.value = [
      { id: 'r1', nombre: 'Administrador' },
      { id: 'r2', nombre: 'Vendedor' },
      { id: 'r3', nombre: 'Almacén' }
    ];
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los usuarios.', life: 3000 });
  } finally {
    loading.value = false;
  }
};

const openDialog = () => {
  form.value = { correo: '', nombre: '', apellido: '', nombreUsuario: '', passwordTemporal: '', rolIds: [] };
  submitted.value = false;
  displayDialog.value = true;
};

const hideDialog = () => {
  displayDialog.value = false;
  submitted.value = false;
};

const saveUser = async () => {
  submitted.value = true;
  if (!form.value.correo || !form.value.nombre || !form.value.nombreUsuario || !form.value.passwordTemporal) return;
  
  saving.value = true;
  try {
    // await companyUserService.create(form.value);
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Usuario invitado correctamente.', life: 3000 });
    hideDialog();
    await loadData();
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo invitar al usuario.', life: 3000 });
  } finally {
    saving.value = false;
  }
};

const toggleStatus = async (user: any) => {
  try {
    // await companyUserService.toggleStatus(user.id);
    user.isActive = !user.isActive;
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Estado actualizado.', life: 3000 });
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el estado.', life: 3000 });
  }
};

const openRolesDialog = (user: any) => {
  selectedUser.value = user;
  selectedRoles.value = user.roles?.map((r: any) => r.id) || [];
  displayRolesDialog.value = true;
};

const saveRoles = async () => {
  saving.value = true;
  try {
    // await companyUserService.assignRoles(selectedUser.value.id, selectedRoles.value);
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Roles asignados correctamente.', life: 3000 });
    displayRolesDialog.value = false;
    await loadData();
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron asignar los roles.', life: 3000 });
  } finally {
    saving.value = false;
  }
};

const forcePasswordChange = async (user: any) => {
  try {
    // await companyUserService.forcePasswordChange(user.id);
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Se ha solicitado cambio de clave.', life: 3000 });
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo procesar la solicitud.', life: 3000 });
  }
};

const revokeSessions = async (user: any) => {
  try {
    // await companyUserService.revokeSessions(user.id);
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Sesiones revocadas.', life: 3000 });
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron revocar las sesiones.', life: 3000 });
  }
};

onMounted(() => {
  loadData();
});
</script>
