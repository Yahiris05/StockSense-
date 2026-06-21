<script setup lang="ts">
/**
 * DashboardView - Panel principal con metricas clave
 * --------------------------------------------------------------
 * Resume el estado del negocio: facturacion del dia, unidades
 * vendidas, valor del inventario y productos en stock bajo. El grafico
 * de "unidades vendidas hoy" se alimenta del observador de estadisticas
 * (Patron Observador), por lo que se actualiza solo al registrar ventas.
 */
import { computed } from 'vue'
import Chart from 'primevue/chart'
import Tag from 'primevue/tag'
import StatCard from '@/components/StatCard.vue'
import { useStore } from '@/store/useStore'
import { formatearMoneda, formatearNumero } from '@/utils/format'

const {
  productos,
  ventasDeHoy,
  totalFacturadoHoy,
  valorInventario,
  unidadesVendidasHoy,
  unidadesVendidasPorProducto,
  productosStockBajo,
} = useStore()

/* ---- Grafico 1: unidades vendidas hoy por producto (barras) ---- */
const ventasChartData = computed(() => {
  // Solo productos con al menos una venta hoy, ordenados de mayor a menor.
  const filas = productos
    .map((p) => ({ nombre: p.nombre, unidades: unidadesVendidasPorProducto[p.id] ?? 0 }))
    .filter((f) => f.unidades > 0)
    .sort((a, b) => b.unidades - a.unidades)

  return {
    labels: filas.map((f) => f.nombre),
    datasets: [
      {
        label: 'Unidades vendidas hoy',
        data: filas.map((f) => f.unidades),
        backgroundColor: '#10b981',
        borderRadius: 6,
        maxBarThickness: 38,
      },
    ],
  }
})

/* ---- Grafico 2: stock actual vs stock minimo (barras agrupadas) ---- */
const stockChartData = computed(() => ({
  labels: productos.map((p) => p.nombre),
  datasets: [
    {
      label: 'Stock actual',
      data: productos.map((p) => p.stock),
      backgroundColor: '#3b82f6',
      borderRadius: 5,
      maxBarThickness: 22,
    },
    {
      label: 'Stock minimo',
      data: productos.map((p) => p.stockMinimo),
      backgroundColor: '#f59e0b',
      borderRadius: 5,
      maxBarThickness: 22,
    },
  ],
}))

const baseOptions = {
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#475569', usePointStyle: true } },
  },
  scales: {
    x: { ticks: { color: '#64748b' }, grid: { display: false } },
    y: { ticks: { color: '#64748b' }, grid: { color: '#e2e8f0' }, beginAtZero: true },
  },
}

const chartOptionsBarras = { ...baseOptions }

const hayVentas = computed(() => unidadesVendidasHoy.value > 0)

function severidadStock(stock: number, minimo: number): 'danger' | 'warn' | 'success' {
  if (stock === 0) return 'danger'
  if (stock <= minimo) return 'warn'
  return 'success'
}
</script>

<template>
  <div class="space-y-6">
    <!-- Encabezado -->
    <div>
      <h1 class="text-xl font-bold text-slate-800 sm:text-2xl">Resumen del negocio</h1>
      <p class="mt-1 text-sm text-slate-500">
        Vista rapida de ventas, inventario y alertas. Los datos se actualizan en tiempo real al
        registrar ventas.
      </p>
    </div>

    <!-- Tarjetas de metricas -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        titulo="Facturado hoy"
        :valor="formatearMoneda(totalFacturadoHoy)"
        icono="pi-dollar"
        color-icono="bg-emerald-100 text-emerald-600"
        :subtitulo="`${ventasDeHoy.length} ventas registradas`"
      />
      <StatCard
        titulo="Unidades vendidas"
        :valor="formatearNumero(unidadesVendidasHoy)"
        icono="pi-shopping-bag"
        color-icono="bg-blue-100 text-blue-600"
        subtitulo="Total del dia"
      />
      <StatCard
        titulo="Valor inventario"
        :valor="formatearMoneda(valorInventario)"
        icono="pi-box"
        color-icono="bg-violet-100 text-violet-600"
        :subtitulo="`${productos.length} productos`"
      />
      <StatCard
        titulo="Productos en alerta"
        :valor="formatearNumero(productosStockBajo.length)"
        icono="pi-exclamation-triangle"
        color-icono="bg-amber-100 text-amber-600"
        subtitulo="Stock en o bajo el minimo"
      />
    </div>

    <!-- Graficos -->
    <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 class="mb-4 text-sm font-semibold text-slate-700">Unidades vendidas hoy</h3>
        <div class="h-72">
          <Chart
            v-if="hayVentas"
            type="bar"
            :data="ventasChartData"
            :options="chartOptionsBarras"
            class="h-full"
          />
          <div v-else class="flex h-full flex-col items-center justify-center text-center text-slate-400">
            <i class="pi pi-chart-bar mb-3 text-4xl" />
            <p class="text-sm">Aun no hay ventas hoy.</p>
            <p class="text-xs">Registra una venta para ver el grafico actualizarse.</p>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 class="mb-4 text-sm font-semibold text-slate-700">Stock actual vs. minimo</h3>
        <div class="h-72">
          <Chart type="bar" :data="stockChartData" :options="chartOptionsBarras" class="h-full" />
        </div>
      </div>
    </div>

    <!-- Panel de alertas de stock bajo -->
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="mb-4 flex items-center gap-2">
        <i class="pi pi-exclamation-triangle text-amber-500" />
        <h3 class="text-sm font-semibold text-slate-700">Productos que requieren atencion</h3>
      </div>

      <div v-if="productosStockBajo.length" class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="p in productosStockBajo"
          :key="p.id"
          class="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3"
        >
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-slate-700">{{ p.nombre }}</p>
            <p class="text-xs text-slate-400">{{ p.categoria }}</p>
          </div>
          <Tag
            :value="`${p.stock} / ${p.stockMinimo}`"
            :severity="severidadStock(p.stock, p.stockMinimo)"
          />
        </div>
      </div>
      <p v-else class="text-sm text-slate-400">
        Todo el inventario esta por encima del nivel minimo.
      </p>
    </div>
  </div>
</template>
