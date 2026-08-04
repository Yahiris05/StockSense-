<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Badge from 'primevue/badge'
import { notificationService } from '@/services/notificationService'
import type { NotificationDto } from '@/types'
import { useToast } from 'primevue/usetoast'
import { formatDate } from '@/utils/format'

const toast = useToast()
const notifications = ref<NotificationDto[]>([])
const loading = ref(false)
const unreadCount = ref(0)

const loadNotifications = async () => {
  loading.value = true
  try {
    const [res, countRes] = await Promise.all([
      notificationService.getPaged(),
      notificationService.getUnreadCount()
    ])
    notifications.value = res.items || []
    unreadCount.value = countRes.count || 0
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las notificaciones', life: 3000 })
  } finally {
    loading.value = false
  }
}

const markAsRead = async (item: NotificationDto) => {
  try {
    await notificationService.markAsRead(item.id, { rowVersion: item.rowVersion || '' })
    await loadNotifications()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al actualizar', life: 3000 })
  }
}

const archive = async (item: NotificationDto) => {
  try {
    await notificationService.archive(item.id, { rowVersion: item.rowVersion || '' })
    await loadNotifications()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al archivar', life: 3000 })
  }
}

const markAllRead = async () => {
  try {
    await notificationService.markAllAsRead()
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Todas las notificaciones marcadas como leídas', life: 3000 })
    await loadNotifications()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al actualizar', life: 3000 })
  }
}

onMounted(() => {
  loadNotifications()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div class="flex items-center gap-3">
        <h1 class="text-xl font-bold text-slate-800 sm:text-2xl">Notificaciones</h1>
        <Badge v-if="unreadCount > 0" :value="unreadCount" severity="danger" />
      </div>
      
      <Button label="Marcar todas como leídas" icon="pi pi-check-circle" outlined @click="markAllRead" :disabled="unreadCount === 0" />
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <DataTable :value="notifications" :loading="loading" stripedRows paginator :rows="10">
        <Column header="Estado" style="width: 5%">
          <template #body="{ data }">
            <i class="pi pi-circle-fill text-xs text-blue-500" v-if="!data.leida" />
          </template>
        </Column>
        <Column header="Fecha" style="width: 15%">
          <template #body="{ data }">
            {{ formatDate(data.fechaCreacionUtc) }}
          </template>
        </Column>
        <Column field="titulo" header="Título" style="width: 25%" />
        <Column field="mensaje" header="Mensaje" style="width: 40%" />
        <Column header="Acciones" style="width: 15%">
          <template #body="{ data }">
            <div class="flex gap-2">
              <Button v-if="!data.leida" icon="pi pi-eye" size="small" outlined title="Marcar como Leída" @click="markAsRead(data)" />
              <Button icon="pi pi-inbox" size="small" outlined severity="secondary" title="Archivar" @click="archive(data)" />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>
