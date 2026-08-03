<script setup lang="ts">
import { ref, computed } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Dropdown from 'primevue/dropdown'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import { useStore } from '@/store/useStore'
import { formatearMoneda } from '@/utils/format'
import type { CategoriaProducto, Producto } from '@/types'

const { productos, productosStockBajo } = useStore()

const busqueda = ref('')
const categoriaFiltro = ref<string>('Todas')
const soloStockBajo = ref(false)

const categoriasDisponibles = ['Todas', 'Alimentos', 'Bebidas', 'Limpieza', 'Cuidado Personal', 'Farmacia']

const productosFiltrados = computed(() => {
  return productos.filter((p: Producto) => {
    const coincideTexto =
      p.nombre.toLowerCase().includes(busqueda.value.toLowerCase()) ||
      p.categoria.toLowerCase().includes(busqueda.value.toLowerCase())

    const coincideCat = categoriaFiltro.value === 'Todas' || p.categoria === categoriaFiltro.value
    const coincideStock = !soloStockBajo.value || p.stock <= p.stockMinimo

    return coincideTexto && coincideCat && coincideStock
  })
})

// Dialog Formulario Producto
const mostrarDialog = ref(false)
const esEdicion = ref(false)
const productoIdEdit = ref<number | null>(null)
const nombre = ref('')
const categoria = ref<CategoriaProducto>('Alimentos')
const unidad = ref('unidades')
const stock = ref(10)
const stockMinimo = ref(5)
const precio = ref(100)
const ventaMensualPromedio = ref(30)
const msgError = ref('')

function abrirNuevoProducto() {
  esEdicion.value = false
  productoIdEdit.value = null
  nombre.value = ''
  categoria.value = 'Alimentos'
  unidad.value = 'unidades'
  stock.value = 10
  stockMinimo.value = 5
  precio.value = 100
  ventaMensualPromedio.value = 30
  msgError.value = ''
  mostrarDialog.value = true
}

function abrirEditarProducto(p: Producto) {
  esEdicion.value = true
  productoIdEdit.value = p.id
  nombre.value = p.nombre
  categoria.value = p.categoria
  unidad.value = p.unidad
  stock.value = p.stock
  stockMinimo.value = p.stockMinimo
  precio.value = p.precio
  ventaMensualPromedio.value = p.ventaMensualPromedio
  msgError.value = ''
  mostrarDialog.value = true
}

function guardarProducto() {
  if (!nombre.value.trim()) {
    msgError.value = 'El nombre del producto es obligatorio.'
    return
  }

  if (esEdicion.value && productoIdEdit.value !== null) {
    const p = productos.find((x: Producto) => x.id === productoIdEdit.value)
    if (p) {
      p.nombre = nombre.value.trim()
      p.categoria = categoria.value
      p.unidad = unidad.value.trim()
      p.stock = stock.value
      p.stockMinimo = stockMinimo.value
      p.precio = precio.value
      p.ventaMensualPromedio = ventaMensualPromedio.value
    }
  } else {
    const nuevoId = Math.max(0, ...productos.map((x: Producto) => x.id)) + 1
    productos.unshift({
      id: nuevoId,
      nombre: nombre.value.trim(),
      categoria: categoria.value,
      unidad: unidad.value.trim(),
      stock: stock.value,
      stockMinimo: stockMinimo.value,
      precio: precio.value,
      ventaMensualPromedio: ventaMensualPromedio.value,
    })
  }

  mostrarDialog.value = false
}

function eliminarProducto(id: number) {
  const index = productos.findIndex((p: Producto) => p.id === id)
  if (index !== -1) {
    productos.splice(index, 1)
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Catálogo de Productos e Inventario</h1>
        <p class="text-xs text-slate-500">
          Administra la existencia, precios y umbrales de stock mínimo de tus artículos
        </p>
      </div>
      <Button
        label="Agregar Producto"
        icon="pi pi-plus"
        title="Registrar un nuevo producto en el catálogo de inventario"
        class="!bg-emerald-600 hover:!bg-emerald-700 !border-none !text-xs !font-semibold !py-2.5"
        @click="abrirNuevoProducto"
      />
    </div>

    <!-- Metrics Bar -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="rounded-xl border border-slate-200 bg-white p-4 flex items-center gap-3">
        <div class="p-3 rounded-lg bg-emerald-50 text-emerald-600">
          <i class="pi pi-box text-xl" />
        </div>
        <div>
          <p class="text-xs text-slate-500 font-medium">Total Productos</p>
          <p class="text-xl font-bold text-slate-900">{{ productos.length }}</p>
        </div>
      </div>

      <div class="rounded-xl border border-amber-200 bg-amber-50/50 p-4 flex items-center gap-3">
        <div class="p-3 rounded-lg bg-amber-100 text-amber-700">
          <i class="pi pi-exclamation-triangle text-xl" />
        </div>
        <div>
          <p class="text-xs text-amber-700 font-medium">Stock Bajo o Crítico</p>
          <p class="text-xl font-bold text-amber-900">{{ productosStockBajo.length }}</p>
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-4 flex items-center gap-3">
        <div class="p-3 rounded-lg bg-teal-50 text-teal-600">
          <i class="pi pi-tags text-xl" />
        </div>
        <div>
          <p class="text-xs text-slate-500 font-medium">Categorías Activas</p>
          <p class="text-xl font-bold text-slate-900">{{ categoriasDisponibles.length - 1 }}</p>
        </div>
      </div>
    </div>

    <!-- Content Table Card -->
    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <div class="p-inputgroup flex-1">
          <span class="p-inputgroup-addon bg-slate-100 border-slate-300">
            <i class="pi pi-search text-slate-400" />
          </span>
          <InputText v-model="busqueda" placeholder="Buscar por nombre o categoría..." class="text-sm" />
        </div>

        <Dropdown
          v-model="categoriaFiltro"
          :options="categoriasDisponibles"
          placeholder="Categoría"
          class="w-full sm:w-48 text-sm"
        />

        <Button
          :label="soloStockBajo ? 'Mostrar Todos' : 'Ver Solo Stock Bajo'"
          :icon="soloStockBajo ? 'pi pi-filter-slash' : 'pi pi-filter'"
          :severity="soloStockBajo ? 'warn' : 'secondary'"
          title="Filtrar u ocultar productos con existencias por debajo del mínimo"
          class="!text-xs"
          @click="soloStockBajo = !soloStockBajo"
        />
      </div>

      <DataTable :value="productosFiltrados" responsiveLayout="scroll" class="p-datatable-sm">
        <Column field="nombre" header="Producto">
          <template #body="{ data }">
            <div>
              <p class="text-xs font-semibold text-slate-900">{{ data.nombre }}</p>
              <span class="text-[11px] text-slate-400 font-mono">ID #{{ data.id }}</span>
            </div>
          </template>
        </Column>

        <Column field="categoria" header="Categoría">
          <template #body="{ data }">
            <Tag :value="data.categoria" severity="info" class="!text-xs" />
          </template>
        </Column>

        <Column field="stock" header="Existencia Actual">
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <span
                class="text-xs font-bold font-mono"
                :class="data.stock <= data.stockMinimo ? 'text-amber-600' : 'text-slate-800'"
              >
                {{ data.stock }} {{ data.unidad }}
              </span>
              <Tag
                v-if="data.stock <= data.stockMinimo"
                value="Bajo Stock"
                severity="warn"
                class="!text-[10px] !py-0.5"
              />
            </div>
          </template>
        </Column>

        <Column field="stockMinimo" header="Stock Mínimo">
          <template #body="{ data }">
            <span class="text-xs text-slate-500 font-mono">{{ data.stockMinimo }} {{ data.unidad }}</span>
          </template>
        </Column>

        <Column field="precio" header="Precio Unitario">
          <template #body="{ data }">
            <span class="text-xs font-semibold text-slate-900">{{ formatearMoneda(data.precio) }}</span>
          </template>
        </Column>

        <Column field="ventaMensualPromedio" header="Prom. Mensual Histórico">
          <template #body="{ data }">
            <span class="text-xs text-slate-600 font-mono">{{ data.ventaMensualPromedio }} {{ data.unidad }}/mes</span>
          </template>
        </Column>

        <Column header="Acciones">
          <template #body="{ data }">
            <div class="flex items-center gap-1">
              <Button
                icon="pi pi-pencil"
                severity="secondary"
                text
                rounded
                aria-label="Editar"
                title="Editar información y existencias de este producto"
                class="!p-1.5"
                @click="abrirEditarProducto(data)"
              />
              <Button
                icon="pi pi-trash"
                severity="danger"
                text
                rounded
                aria-label="Eliminar"
                title="Eliminar este producto del catálogo"
                class="!p-1.5 hover:!bg-rose-50"
                @click="eliminarProducto(data.id)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Dialog Crear / Editar Producto -->
    <Dialog
      v-model:visible="mostrarDialog"
      :header="esEdicion ? 'Editar Producto' : 'Agregar Nuevo Producto'"
      modal
      class="w-full max-w-lg"
    >
      <div class="space-y-4 py-2">
        <Message v-if="msgError" severity="error" :closable="false" class="text-xs">
          {{ msgError }}
        </Message>

        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Nombre del Producto *</label>
          <InputText v-model="nombre" placeholder="ej. Arroz Súper Selecto" class="w-full text-sm" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Categoría</label>
            <Dropdown
              v-model="categoria"
              :options="categoriasDisponibles.filter((c) => c !== 'Todas')"
              class="w-full text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Unidad de Medida</label>
            <InputText v-model="unidad" placeholder="ej. sacos, fundas, kg" class="w-full text-sm" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Existencia Actual (Stock)</label>
            <InputNumber v-model="stock" :min="0" class="w-full" inputClass="w-full text-sm" />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Umbral Stock Mínimo</label>
            <InputNumber v-model="stockMinimo" :min="0" class="w-full" inputClass="w-full text-sm" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Precio Unitario (RD$)</label>
            <InputNumber v-model="precio" mode="currency" currency="DOP" locale="es-DO" class="w-full" inputClass="w-full text-sm" />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Venta Mensual Promedio</label>
            <InputNumber v-model="ventaMensualPromedio" :min="0" class="w-full" inputClass="w-full text-sm" />
          </div>
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" severity="secondary" text class="!text-xs" @click="mostrarDialog = false" />
        <Button
          :label="esEdicion ? 'Guardar Cambios' : 'Crear Producto'"
          icon="pi pi-check"
          class="!bg-emerald-600 !border-none !text-xs"
          @click="guardarProducto"
        />
      </template>
    </Dialog>
  </div>
</template>
