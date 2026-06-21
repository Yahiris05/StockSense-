<script setup lang="ts">
/**
 * PrediccionesView - Modulo 2: Predicciones y Compras (Patron Estrategia)
 * --------------------------------------------------------------
 * Tabla de productos con su demanda predicha y recomendacion de compra.
 * El Dropdown permite cambiar la "Estrategia de Prediccion" en tiempo de
 * ejecucion; al hacerlo, la columna "Demanda Predicha" y las
 * recomendaciones automaticas se recalculan dinamicamente, demostrando
 * el Patron Estrategia sin tocar la logica de la vista.
 */
import { computed } from 'vue'
import Select from 'primevue/select'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import ProgressBar from 'primevue/progressbar'
import StatCard from '@/components/StatCard.vue'
import { useStore } from '@/store/useStore'
import { formatearNumero } from '@/utils/format'
import type { Producto, ResultadoPrediccion } from '@/types'

const { productos, predicciones, estrategias, estrategiaActivaId, estrategiaActiva, setEstrategia } =
  useStore()

// Combina cada producto con su prediccion para alimentar la tabla.
interface FilaPrediccion {
  producto: Producto
  prediccion: ResultadoPrediccion
}

const filas = computed<FilaPrediccion[]>(() =>
  productos.map((producto) => {
    const prediccion = predicciones.value.find((p) => p.productoId === producto.id)!
    return { producto, prediccion }
  }),
)

// Resumen: productos que requieren compra y total de unidades sugeridas.
const productosARecomprar = computed(
  () => filas.value.filter((f) => f.prediccion.cantidadRecomendada > 0).length,
)
const unidadesTotalesRecomendadas = computed(() =>
  filas.value.reduce((acc, f) => acc + f.prediccion.cantidadRecomendada, 0),
)

// Lista de recomendaciones de compra accionables (solo las que requieren compra).
const recomendacionesCompra = computed(() =>
  filas.value
    .filter((f) => f.prediccion.cantidadRecomendada > 0)
    .sort((a, b) => b.prediccion.cantidadRecomendada - a.prediccion.cantidadRecomendada),
)

// Adaptador para el v-model del Select (usa el id de la estrategia).
const estrategiaSeleccionada = computed<string>({
  get: () => estrategiaActivaId.value,
  set: (id) => setEstrategia(id),
})

function severidadConfianza(confianza: number): 'success' | 'info' | 'warn' {
  if (confianza >= 85) return 'success'
  if (confianza >= 70) return 'info'
  return 'warn'
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-800 sm:text-2xl">Predicciones de Demanda y Compras</h1>
      <p class="mt-1 text-sm text-slate-500">
        Cambia la estrategia de prediccion y observa como se recalculan la demanda y las
        recomendaciones de compra
        <span class="font-medium text-emerald-600">(Patron Estrategia)</span>.
      </p>
    </div>

    <!-- Selector de estrategia -->
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div class="flex-1">
          <label class="mb-1.5 block text-xs font-medium text-slate-600">
            Estrategia de prediccion
          </label>
          <Select
            v-model="estrategiaSeleccionada"
            :options="estrategias"
            option-label="nombre"
            option-value="id"
            class="w-full md:w-96"
          />
        </div>
        <div class="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 md:max-w-md">
          <i class="pi pi-info-circle mt-0.5 text-emerald-600" />
          <div>
            <p class="text-sm font-semibold text-emerald-800">{{ estrategiaActiva.nombre }}</p>
            <p class="mt-0.5 text-xs text-emerald-700">{{ estrategiaActiva.descripcion }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Resumen -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard
        titulo="Productos a recomprar"
        :valor="formatearNumero(productosARecomprar)"
        icono="pi-shopping-cart"
        color-icono="bg-amber-100 text-amber-600"
        subtitulo="Segun la estrategia activa"
      />
      <StatCard
        titulo="Unidades sugeridas"
        :valor="formatearNumero(unidadesTotalesRecomendadas)"
        icono="pi-arrow-up-right"
        color-icono="bg-emerald-100 text-emerald-600"
        subtitulo="Total recomendado a comprar"
      />
      <StatCard
        titulo="Confianza del modelo"
        :valor="`${estrategiaActiva.id === 'ia-simulada' ? 91 : 68}%`"
        icono="pi-bolt"
        color-icono="bg-blue-100 text-blue-600"
        subtitulo="Nivel estimado de precision"
      />
    </div>

    <!-- Tabla de predicciones -->
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 class="mb-4 text-sm font-semibold text-slate-700">Demanda predicha por producto</h3>
      <DataTable
        :value="filas"
        data-key="producto.id"
        striped-rows
        size="small"
        scrollable
        scroll-height="500px"
        class="text-sm"
      >
        <Column field="producto.nombre" header="Producto">
          <template #body="{ data }">
            <div>
              <p class="font-medium text-slate-700">{{ data.producto.nombre }}</p>
              <p class="text-xs text-slate-400">{{ data.producto.categoria }}</p>
            </div>
          </template>
        </Column>

        <Column header="Stock actual" style="width: 8rem">
          <template #body="{ data }">
            <span
              :class="
                data.producto.stock <= data.producto.stockMinimo
                  ? 'font-semibold text-amber-600'
                  : 'text-slate-700'
              "
            >
              {{ data.producto.stock }} {{ data.producto.unidad }}
            </span>
          </template>
        </Column>

        <Column field="producto.ventaMensualPromedio" header="Prom. mensual" style="width: 8rem">
          <template #body="{ data }">
            <span class="text-slate-600">{{ data.producto.ventaMensualPromedio }}</span>
          </template>
        </Column>

        <Column header="Demanda predicha" style="width: 9rem">
          <template #body="{ data }">
            <span class="inline-flex items-center gap-1.5 font-bold text-emerald-700">
              <i class="pi pi-chart-line text-xs" />
              {{ data.prediccion.demandaPredicha }}
            </span>
          </template>
        </Column>

        <Column header="Recomendacion de compra">
          <template #body="{ data }">
            <Tag
              v-if="data.prediccion.cantidadRecomendada > 0"
              severity="warn"
              :value="data.prediccion.recomendacion"
            />
            <span v-else class="inline-flex items-center gap-1.5 text-xs text-emerald-600">
              <i class="pi pi-check-circle" />
              Inventario suficiente
            </span>
          </template>
        </Column>

        <Column header="Confianza" style="width: 9rem">
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <ProgressBar
                :value="data.prediccion.confianza"
                :show-value="false"
                style="height: 6px"
                class="w-16"
              />
              <Tag
                :value="`${data.prediccion.confianza}%`"
                :severity="severidadConfianza(data.prediccion.confianza)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Recomendaciones automaticas accionables -->
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="mb-4 flex items-center gap-2">
        <i class="pi pi-list-check text-emerald-600" />
        <h3 class="text-sm font-semibold text-slate-700">Recomendaciones automaticas de compra</h3>
      </div>

      <div v-if="recomendacionesCompra.length" class="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div
          v-for="fila in recomendacionesCompra"
          :key="fila.producto.id"
          class="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
        >
          <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
            <i class="pi pi-cart-plus" />
          </div>
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-slate-700">{{ fila.prediccion.recomendacion }}</p>
            <p class="text-xs text-slate-400">
              Demanda estimada: {{ fila.prediccion.demandaPredicha }} {{ fila.producto.unidad }}
            </p>
          </div>
        </div>
      </div>
      <p v-else class="text-sm text-slate-400">
        Con esta estrategia, ningun producto requiere compra inmediata.
      </p>
    </div>
  </div>
</template>
