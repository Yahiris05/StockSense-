<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import { forecastService } from '@/services/forecastService'
import { useToast } from 'primevue/usetoast'

const toast = useToast()

const activeTab = ref('0')
const loading = ref(false)

// Data refs
const productForecasts = ref<any[]>([])
const recommendations = ref<any[]>([])
const forecastRuns = ref<any[]>([])

// Query params
const searchQuery = ref('')
const horizonDays = ref(30)
const horizonOptions = [
  { label: '30 días', value: 30 },
  { label: '60 días', value: 60 },
  { label: '90 días', value: 90 },
]

const loadData = async () => {
  loading.value = true
  try {
    const [pRes, rRes, frRes] = await Promise.all([
      forecastService.getProductForecasts(),
      forecastService.getRecommendations(),
      forecastService.getRuns()
    ])
    productForecasts.value = pRes.items || []
    recommendations.value = rRes.items || []
    forecastRuns.value = frRes.items || []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar predicciones', life: 3000 })
  } finally {
    loading.value = false
  }
}

const runForecastModel = async () => {
  loading.value = true
  try {
    const hoy = new Date()
    const noventaDiasAtras = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    await forecastService.createRun({
      horizonteDias: horizonDays.value,
      fechaHistoricoDesdeUtc: noventaDiasAtras.toISOString(),
      fechaHistoricoHastaUtc: hoy.toISOString(),
    })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Modelo ejecutado correctamente', life: 3000 })
    await loadData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al ejecutar el modelo', life: 3000 })
  } finally {
    loading.value = false
  }
}

const convertToPurchase = async (rec: any) => {
  try {
    await forecastService.convertToPurchase(rec.id, {
      proveedorId: rec.proveedorId || '00000000-0000-0000-0000-000000000000',
      numeroCompra: 'COMPRA-REC-' + Math.floor(Math.random() * 10000),
      rowVersion: rec.rowVersion || '',
    })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Recomendación convertida a compra', life: 3000 })
    await loadData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al convertir a compra', life: 3000 })
  }
}

onMounted(() => {
  loadData()
})

const getConfidenceSeverity = (conf: number) => {
  if (conf >= 85) return 'success'
  if (conf >= 70) return 'info'
  return 'warn'
}

const getRiskSeverity = (risk: string) => {
  const map: any = { Critico: 'danger', Alto: 'warn', Medio: 'info', Bajo: 'success' }
  return map[risk] || 'info'
}

</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-800 sm:text-2xl">Predicciones y Compras</h1>
      <p class="mt-1 text-sm text-slate-500">Gestión de pronósticos de demanda y recomendaciones automatizadas</p>
    </div>

    <Tabs v-model:value="activeTab">
      <TabList>
        <Tab value="0">Predicciones de Demanda</Tab>
        <Tab value="1">Recomendaciones de Compra</Tab>
        <Tab value="2">Ejecuciones del Modelo</Tab>
      </TabList>
      <TabPanels>
        <!-- Tab 1: Predicciones de Demanda -->
        <TabPanel value="0">
          <div class="mb-4 flex gap-2">
            <span class="p-input-icon-left w-full md:w-80">
              <i class="pi pi-search" />
              <InputText v-model="searchQuery" placeholder="Buscar producto..." class="w-full" @keyup.enter="loadData" />
            </span>
            <Button icon="pi pi-search" @click="loadData" />
          </div>
          <DataTable :value="productForecasts" :loading="loading" stripedRows>
            <Column field="productoNombre" header="Producto" />
            <Column field="demandaProyectada" header="Demanda Proyectada" />
            <Column header="Nivel de Confianza">
              <template #body="{ data }">
                <Tag :value="data.confianza + '%'" :severity="getConfidenceSeverity(data.confianza)" />
              </template>
            </Column>
            <Column field="estado" header="Estado" />
          </DataTable>
        </TabPanel>

        <!-- Tab 2: Recomendaciones de Compra -->
        <TabPanel value="1">
          <DataTable :value="recommendations" :loading="loading" stripedRows>
            <Column field="productoNombre" header="Producto" />
            <Column header="Nivel de Riesgo">
              <template #body="{ data }">
                <Tag :value="data.riesgo" :severity="getRiskSeverity(data.riesgo)" />
              </template>
            </Column>
            <Column field="cantidadRecomendada" header="Cantidad Recomendada" />
            <Column field="costoEstimado" header="Costo Estimado" />
            <Column header="Acciones">
              <template #body="{ data }">
                <Button label="Convertir a Compra" size="small" outlined @click="convertToPurchase(data.id)" />
              </template>
            </Column>
          </DataTable>
        </TabPanel>

        <!-- Tab 3: Ejecuciones del Modelo -->
        <TabPanel value="2">
          <div class="mb-4 flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <p class="text-sm font-semibold">Ejecutar Modelo Predictivo</p>
              <p class="text-xs text-slate-500">Genera nuevas predicciones y recomendaciones basadas en datos recientes.</p>
            </div>
            <div class="ml-auto flex items-center gap-2">
              <Dropdown v-model="horizonDays" :options="horizonOptions" optionLabel="label" optionValue="value" placeholder="Horizonte" />
              <Button label="Ejecutar Modelo" icon="pi pi-bolt" @click="runForecastModel" :loading="loading" />
            </div>
          </div>
          <DataTable :value="forecastRuns" :loading="loading" stripedRows>
            <Column field="fechaInicio" header="Fecha" />
            <Column field="diasHorizonte" header="Horizonte (días)" />
            <Column field="estado" header="Estado">
              <template #body="{ data }">
                <Tag :value="data.estado" :severity="data.estado === 'Completado' ? 'success' : 'info'" />
              </template>
            </Column>
            <Column field="productosProcesados" header="Productos Procesados" />
          </DataTable>
        </TabPanel>
      </TabPanels>
    </Tabs>
  </div>
</template>
