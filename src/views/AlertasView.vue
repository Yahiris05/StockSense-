<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Dropdown from 'primevue/dropdown'
import { alertService } from '@/services/alertService'
import type { AlertDto } from '@/types'
import { useToast } from 'primevue/usetoast'

const toast = useToast()

const alerts = ref<any[]>([])
const loading = ref(false)
const generating = ref(false)

const statusFilter = ref<string | null>(null)
const statusOptions = [
  { label: 'Todas', value: null },
  { label: 'Pendiente', value: 'Pendiente' },
  { label: 'Resuelta', value: 'Resuelta' },
  { label: 'Ignorada', value: 'Ignorada' },
]

const loadAlerts = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (statusFilter.value) params.estado = statusFilter.value
    
    const res = await alertService.getPaged(params)
    alerts.value = res.items || []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las alertas', life: 3000 })
  } finally {
    loading.value = false
  }
}

const generateAlerts = async () => {
  generating.value = true
  try {
    await alertService.generate()
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Alertas generadas correctamente', life: 3000 })
    await loadAlerts()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al generar alertas', life: 3000 })
  } finally {
    generating.value = false
  }
}

const changeStatus = async (data: AlertDto, estadoNum: number) => {
  try {
    await alertService.changeStatus(data.id, { estado: estadoNum, rowVersion: data.rowVersion || '' })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Estado de la alerta actualizado', life: 3000 })
    await loadAlerts()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cambiar estado', life: 3000 })
  }
}

const getPrioritySeverity = (priority: any) => {
  const map: any = { 1: 'info', 2: 'warn', 3: 'danger', Alta: 'danger', Media: 'warn', Baja: 'info' }
  return map[priority] || 'info'
}

onMounted(() => {
  loadAlerts()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-xl font-bold text-slate-800 sm:text-2xl">Alertas del Sistema</h1>
        <p class="mt-1 text-sm text-slate-500">Centro de alertas y advertencias operativas</p>
      </div>
      
      <div class="flex items-center gap-2">
        <Dropdown v-model="statusFilter" :options="statusOptions" optionLabel="label" optionValue="value" placeholder="Filtrar por estado" @change="loadAlerts" />
        <Button label="Generar Alertas Ahora" icon="pi pi-refresh" @click="generateAlerts" :loading="generating" />
      </div>
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <DataTable :value="alerts" :loading="loading" stripedRows paginator :rows="10">
        <Column field="fechaGeneracionUtc" header="Fecha" style="width: 15%" />
        <Column field="titulo" header="Título" style="width: 15%" />
        <Column field="mensaje" header="Mensaje" style="width: 30%" />
        <Column header="Prioridad" style="width: 10%">
          <template #body="{ data }">
            <Tag :value="data.prioridad === 3 ? 'Alta' : data.prioridad === 2 ? 'Media' : 'Baja'" :severity="getPrioritySeverity(data.prioridad)" />
          </template>
        </Column>
        <Column field="estado" header="Estado" style="width: 10%">
          <template #body="{ data }">
            <Tag :value="data.estado === 2 ? 'Resuelta' : data.estado === 3 ? 'Ignorada' : 'Pendiente'" :severity="data.estado === 1 ? 'warn' : 'success'" />
          </template>
        </Column>
        <Column header="Acciones" style="width: 20%">
          <template #body="{ data }">
            <div class="flex gap-2" v-if="data.estado === 1">
              <Button icon="pi pi-check" size="small" outlined severity="success" title="Marcar como Resuelta" @click="changeStatus(data, 2)" />
              <Button icon="pi pi-times" size="small" outlined severity="secondary" title="Ignorar" @click="changeStatus(data, 3)" />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>
