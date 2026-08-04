<script setup lang="ts">
import { ref, onMounted } from 'vue'
import FileUpload from 'primevue/fileupload'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { importService } from '@/services/importService'
import { useToast } from 'primevue/usetoast'

const toast = useToast()

const imports = ref<any[]>([])
const loading = ref(false)

const errorsDialogVisible = ref(false)
const currentErrors = ref<any[]>([])

const loadImports = async () => {
  loading.value = true
  try {
    const res = await importService.getPaged()
    imports.value = res.items || []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las importaciones', life: 3000 })
  } finally {
    loading.value = false
  }
}

const onUploadProducts = async (event: any) => {
  const file = event.files[0]
  if (!file) return
  try {
    await importService.importProducts(file)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Productos importados', life: 3000 })
    event.options.clear()
    await loadImports()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error en la importación', life: 3000 })
  }
}

const onUploadStock = async (event: any) => {
  const file = event.files[0]
  if (!file) return
  try {
    await importService.importOpeningStock(file)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Stock inicial importado', life: 3000 })
    event.options.clear()
    await loadImports()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error en la importación', life: 3000 })
  }
}

const onUploadSales = async (event: any) => {
  const file = event.files[0]
  if (!file) return
  try {
    await importService.importHistoricalSales(file)
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Ventas históricas importadas', life: 3000 })
    event.options.clear()
    await loadImports()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error en la importación', life: 3000 })
  }
}

const showErrors = async (id: string) => {
  try {
    currentErrors.value = await importService.getErrors(id)
    errorsDialogVisible.value = true
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar detalles', life: 3000 })
  }
}

onMounted(() => {
  loadImports()
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-800 sm:text-2xl">Importaciones Masivas</h1>
      <p class="mt-1 text-sm text-slate-500">Sube archivos CSV para importar datos al sistema</p>
    </div>

    <!-- Dropzones -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm text-center">
        <h3 class="mb-2 text-sm font-semibold text-slate-700">Catálogo de Productos</h3>
        <FileUpload mode="basic" name="archivo" accept=".csv" customUpload @uploader="onUploadProducts" chooseLabel="Seleccionar CSV" class="w-full" />
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm text-center">
        <h3 class="mb-2 text-sm font-semibold text-slate-700">Stock Inicial</h3>
        <FileUpload mode="basic" name="archivo" accept=".csv" customUpload @uploader="onUploadStock" chooseLabel="Seleccionar CSV" class="w-full" />
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm text-center">
        <h3 class="mb-2 text-sm font-semibold text-slate-700">Ventas Históricas</h3>
        <FileUpload mode="basic" name="archivo" accept=".csv" customUpload @uploader="onUploadSales" chooseLabel="Seleccionar CSV" class="w-full" />
      </div>
    </div>

    <!-- Historial -->
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 class="mb-4 text-md font-semibold text-slate-700">Historial de Importaciones</h3>
      <DataTable :value="imports" :loading="loading" stripedRows paginator :rows="10">
        <Column field="fecha" header="Fecha" />
        <Column field="tipo" header="Tipo" />
        <Column field="estado" header="Estado">
          <template #body="{ data }">
            <Tag :value="data.estado" :severity="data.estado === 'Completado' ? 'success' : data.estado === 'Error' ? 'danger' : 'warn'" />
          </template>
        </Column>
        <Column field="filasProcesadas" header="Filas Procesadas" />
        <Column field="filasConError" header="Errores" />
        <Column header="Detalles">
          <template #body="{ data }">
            <Button v-if="data.filasConError > 0" icon="pi pi-exclamation-circle" size="small" outlined severity="danger" title="Ver Errores" @click="showErrors(data.id)" />
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Dialogo de Errores -->
    <Dialog v-model:visible="errorsDialogVisible" modal header="Detalle de Errores" :style="{ width: '50vw' }">
      <DataTable :value="currentErrors" stripedRows size="small" paginator :rows="5">
        <Column field="fila" header="Fila" style="width: 10%" />
        <Column field="codigo" header="Código" style="width: 20%" />
        <Column field="campo" header="Campo" style="width: 20%" />
        <Column field="mensaje" header="Mensaje" style="width: 50%" />
      </DataTable>
    </Dialog>
  </div>
</template>
