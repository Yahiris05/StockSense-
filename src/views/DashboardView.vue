<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Chart from 'primevue/chart'
import Button from 'primevue/button'
import Calendar from 'primevue/calendar'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import StatCard from '@/components/StatCard.vue'
import { dashboardService } from '@/services/dashboardService'
import { formatearMoneda, formatearNumero } from '@/utils/format'
import { useToast } from 'primevue/usetoast'

const toast = useToast()

const fechaDesde = ref<Date | null>(null)
const fechaHasta = ref<Date | null>(null)

const summary = ref<any>({})
const salesMetrics = ref<any>({})
const inventoryMetrics = ref<any>({})
const purchasesMetrics = ref<any>({})
const forecastMetrics = ref<any>({})

const chartData = ref<any>({})
const chartOptions = ref<any>({
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#94a3b8', usePointStyle: true, font: { family: 'Inter', size: 11 } } } },
  scales: {
    x: { ticks: { color: '#64748b', font: { family: 'Inter', size: 10 } }, grid: { display: false } },
    y: { ticks: { color: '#64748b', font: { family: 'Inter', size: 10 } }, grid: { color: 'rgba(51, 65, 85, 0.25)', drawTicks: false }, border: { dash: [4, 4] } },
  },
})

const loading = ref(false)

const loadDashboard = async () => {
  loading.value = true
  try {
    const params = {
      fechaDesdeUtc: fechaDesde.value ? fechaDesde.value.toISOString() : undefined,
      fechaHastaUtc: fechaHasta.value ? fechaHasta.value.toISOString() : undefined
    }

    const [sum, sales, inv, pur, forc] = await Promise.all([
      dashboardService.getSummary(params),
      dashboardService.getSalesMetrics(params),
      dashboardService.getInventoryMetrics(params),
      dashboardService.getPurchasesMetrics(params),
      dashboardService.getForecastMetrics(params)
    ])

    summary.value = sum
    salesMetrics.value = sales
    inventoryMetrics.value = inv
    purchasesMetrics.value = pur
    forecastMetrics.value = forc

    // Setup chart using series data
    const labels = sales.serie?.map(s => s.periodoUtc) || ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
    const salesData = sales.serie?.map(s => s.valor) || [100, 200, 150, 300, 250, 400, 350]
    const purchasesData = pur.serie?.map(p => p.valor) || [80, 150, 120, 250, 200, 300, 280]

    chartData.value = {
      labels,
      datasets: [
        {
          label: 'Ventas',
          data: salesData,
          borderColor: '#c59b48',
          borderWidth: 2,
          pointRadius: 2,
          pointBackgroundColor: '#c59b48',
          pointHoverRadius: 5,
          tension: 0.45
        },
        {
          label: 'Compras',
          data: purchasesData,
          borderColor: '#64748b',
          borderWidth: 2,
          pointRadius: 2,
          pointBackgroundColor: '#64748b',
          pointHoverRadius: 5,
          tension: 0.45
        }
      ]
    }

  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el dashboard', life: 3000 })
  } finally {
    loading.value = false
  }
}

const setPreset = (preset: string) => {
  const hoy = new Date()
  if (preset === 'hoy') {
    fechaDesde.value = new Date(hoy.setHours(0,0,0,0))
    fechaHasta.value = new Date(hoy.setHours(23,59,59,999))
  } else if (preset === 'semana') {
    const primerDia = new Date(hoy.setDate(hoy.getDate() - hoy.getDay() + 1))
    fechaDesde.value = new Date(primerDia.setHours(0,0,0,0))
    fechaHasta.value = new Date()
  } else if (preset === 'mes') {
    fechaDesde.value = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
    fechaHasta.value = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0, 23, 59, 59, 999)
  }
  loadDashboard()
}

onMounted(() => {
  setPreset('mes') // default
})

</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-xl font-serif font-bold tracking-wide text-slate-50 sm:text-2xl">Dashboard General</h1>
        <p class="mt-1 text-sm text-slate-400">Resumen de métricas clave y rendimiento en tiempo real</p>
      </div>
      
      <div class="flex flex-wrap items-center gap-2">
        <Button label="Hoy" size="small" outlined @click="setPreset('hoy')" />
        <Button label="Esta Semana" size="small" outlined @click="setPreset('semana')" />
        <Button label="Este Mes" size="small" outlined @click="setPreset('mes')" />
        
        <Calendar v-model="fechaDesde" placeholder="Desde" showIcon class="w-40" />
        <Calendar v-model="fechaHasta" placeholder="Hasta" showIcon class="w-40" />
        <Button icon="pi pi-search" @click="loadDashboard" :loading="loading" />
      </div>
    </div>

    <!-- Cards -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      <StatCard
        titulo="Ventas Totales"
        :valor="formatearMoneda(summary?.ventasTotales || 0)"
        icono="pi-dollar"
        color-icono="text-emerald-500"
      />
      <StatCard
        titulo="Compras Totales"
        :valor="formatearMoneda(summary?.comprasTotales || 0)"
        icono="pi-shopping-cart"
        color-icono="text-gold-500"
      />
      <StatCard
        titulo="Productos Activos"
        :valor="formatearNumero(inventoryMetrics?.productosActivos || 0)"
        icono="pi-box"
        color-icono="text-gold-500"
      />
      <StatCard
        titulo="Valor Inventario"
        :valor="formatearMoneda(inventoryMetrics?.valorTotal || 0)"
        icono="pi-wallet"
        color-icono="text-gold-500"
      />
      <StatCard
        titulo="Recomendaciones Críticas"
        :valor="formatearNumero(forecastMetrics?.recomendacionesCriticas || 0)"
        icono="pi-bolt"
        color-icono="text-amber-500"
      />
      <StatCard
        titulo="Stock Bajo"
        :valor="formatearNumero(inventoryMetrics?.stockBajo || 0)"
        icono="pi-exclamation-triangle"
        color-icono="text-red-500"
      />
    </div>

    <!-- Chart -->
    <div class="rounded-lg border border-slate-700 bg-slate-800 p-5 shadow-lg shadow-black/30">
      <h3 class="mb-4 text-sm font-serif font-bold text-slate-200">Tendencias de Ventas vs Compras</h3>
      <div class="h-72">
        <Chart type="line" :data="chartData" :options="chartOptions" class="h-full" />
      </div>
    </div>

    <!-- Tables -->
    <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <div class="rounded-lg border border-slate-700 bg-slate-800 p-5 shadow-lg shadow-black/30">
        <h3 class="mb-4 text-sm font-serif font-bold text-slate-200">Productos Más Vendidos</h3>
        <DataTable :value="salesMetrics?.topProductos || []" size="small" :loading="loading" emptyMessage="No hay datos disponibles.">
          <Column field="nombre" header="Producto"></Column>
          <Column field="cantidad" header="Cantidad" style="width: 25%"></Column>
          <Column field="total" header="Total" style="width: 25%">
            <template #body="{ data }">
              {{ formatearMoneda(data.total) }}
            </template>
          </Column>
        </DataTable>
      </div>

      <div class="rounded-lg border border-slate-700 bg-slate-800 p-5 shadow-lg shadow-black/30">
        <h3 class="mb-4 text-sm font-serif font-bold text-slate-200">Principales Proveedores</h3>
        <DataTable :value="purchasesMetrics?.topProveedores || []" size="small" :loading="loading" emptyMessage="No hay datos disponibles.">
          <Column field="nombre" header="Proveedor"></Column>
          <Column field="ordenes" header="Órdenes" style="width: 25%"></Column>
          <Column field="total" header="Total" style="width: 25%">
            <template #body="{ data }">
              {{ formatearMoneda(data.total) }}
            </template>
          </Column>
        </DataTable>
      </div>
    </div>
  </div>
</template>
