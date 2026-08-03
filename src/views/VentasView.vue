<script setup lang="ts">
/**
 * VentasView - Modulo 1: Registro de Ventas (Patron Observador)
 * --------------------------------------------------------------
 * Formulario para registrar una venta y tabla con el historial del dia.
 * Al registrar, el store dispara el evento de venta y los observadores
 * reaccionan: se reduce el stock, se evalua la alerta de stock bajo
 * (Toast instantaneo) y se actualizan las estadisticas del Dashboard.
 */
import { computed, ref, watch } from 'vue'
import Select from 'primevue/select'
import InputNumber from 'primevue/inputnumber'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Message from 'primevue/message'
import { useStore } from '@/store/useStore'
import { formatearMoneda, formatearHora } from '@/utils/format'
import type { Producto } from '@/types'

const { productos, ventasDeHoy, registrarVenta } = useStore()

/* ---- Estado del formulario ---- */
const productoId = ref<number | null>(null)
const cantidad = ref<number>(1)
const precio = ref<number>(0)

const productoSeleccionado = computed<Producto | undefined>(() =>
  productos.find((p) => p.id === productoId.value),
)

// Al elegir un producto, autocompleta el precio sugerido y resetea la cantidad.
watch(productoId, () => {
  if (productoSeleccionado.value) {
    precio.value = productoSeleccionado.value.precio
    cantidad.value = 1
  }
})

/* ---- Validaciones de UI ---- */
const stockInsuficiente = computed(
  () =>
    !!productoSeleccionado.value && cantidad.value > productoSeleccionado.value.stock,
)

const formularioValido = computed(
  () =>
    !!productoSeleccionado.value &&
    cantidad.value > 0 &&
    precio.value >= 0 &&
    !stockInsuficiente.value,
)

const totalPrevisto = computed(() => cantidad.value * precio.value)

/* ---- Accion principal ---- */
function onRegistrar(): void {
  if (!formularioValido.value || productoId.value === null) return
  registrarVenta(productoId.value, cantidad.value, precio.value)
  // Reinicia la cantidad; el producto permanece para registrar otra venta rapida.
  cantidad.value = 1
}

function severidadStock(p: Producto): 'danger' | 'warn' | 'success' {
  if (p.stock === 0) return 'danger'
  if (p.stock <= p.stockMinimo) return 'warn'
  return 'success'
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-800 sm:text-2xl">Registro de Ventas</h1>
      <p class="mt-1 text-sm text-slate-500">
        Registra una venta y observa como el sistema actualiza el inventario, dispara alertas y
        alimenta el dashboard automaticamente
        <span class="font-medium text-emerald-600">(Patron Observador)</span>.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <!-- Formulario -->
      <div class="lg:col-span-1">
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 class="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <i class="pi pi-plus-circle text-emerald-600" />
            Nueva venta
          </h3>

          <div class="space-y-4">
            <!-- Producto -->
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-600">Producto</label>
              <Select
                v-model="productoId"
                :options="productos"
                option-label="nombre"
                option-value="id"
                placeholder="Selecciona un producto"
                class="w-full"
                filter
              >
                <template #option="{ option }">
                  <div class="flex w-full items-center justify-between gap-3">
                    <span>{{ option.nombre }}</span>
                    <span class="text-xs text-slate-400">{{ option.stock }} {{ option.unidad }}</span>
                  </div>
                </template>
              </Select>
            </div>

            <!-- Info del producto seleccionado -->
            <div
              v-if="productoSeleccionado"
              class="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
            >
              <span class="text-slate-500">Stock disponible</span>
              <Tag
                :value="`${productoSeleccionado.stock} ${productoSeleccionado.unidad}`"
                :severity="severidadStock(productoSeleccionado)"
              />
            </div>

            <!-- Cantidad -->
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-600">Cantidad</label>
              <InputNumber
                v-model="cantidad"
                :min="1"
                show-buttons
                button-layout="horizontal"
                class="w-full"
              >
                <template #incrementbuttonicon><i class="pi pi-plus" /></template>
                <template #decrementbuttonicon><i class="pi pi-minus" /></template>
              </InputNumber>
            </div>

            <!-- Precio -->
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-600">Precio unitario</label>
              <InputNumber
                v-model="precio"
                mode="currency"
                currency="DOP"
                locale="es-DO"
                :min="0"
                class="w-full"
              />
            </div>

            <!-- Mensaje de stock insuficiente -->
            <Message v-if="stockInsuficiente" severity="error" :closable="false">
              La cantidad supera el stock disponible.
            </Message>

            <!-- Total -->
            <div class="flex items-center justify-between border-t border-slate-100 pt-3">
              <span class="text-sm text-slate-500">Total</span>
              <span class="text-lg font-bold text-slate-800">{{ formatearMoneda(totalPrevisto) }}</span>
            </div>

            <Button
              label="Registrar venta"
              icon="pi pi-check"
              title="Registrar la transacción de venta y actualizar existencias del inventario"
              class="w-full"
              :disabled="!formularioValido"
              @click="onRegistrar"
            />
          </div>
        </div>
      </div>

      <!-- Historial del dia -->
      <div class="lg:col-span-2">
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <i class="pi pi-history text-slate-500" />
              Historial de ventas de hoy
            </h3>
            <span class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {{ ventasDeHoy.length }} ventas
            </span>
          </div>

          <DataTable
            :value="ventasDeHoy"
            :rows="8"
            :paginator="ventasDeHoy.length > 8"
            data-key="id"
            striped-rows
            size="small"
            scrollable
            scroll-height="460px"
            class="text-sm"
          >
            <template #empty>
              <div class="py-10 text-center text-slate-400">
                <i class="pi pi-inbox mb-2 block text-3xl" />
                Aun no se han registrado ventas hoy.
              </div>
            </template>

            <Column field="fecha" header="Hora" style="width: 5rem">
              <template #body="{ data }">
                <span class="text-slate-500">{{ formatearHora(data.fecha) }}</span>
              </template>
            </Column>
            <Column field="productoNombre" header="Producto" />
            <Column field="cantidad" header="Cant." style="width: 5rem">
              <template #body="{ data }">
                <span class="font-medium">{{ data.cantidad }}</span>
              </template>
            </Column>
            <Column field="precioUnitario" header="Precio" style="width: 7rem">
              <template #body="{ data }">{{ formatearMoneda(data.precioUnitario) }}</template>
            </Column>
            <Column field="total" header="Total" style="width: 8rem">
              <template #body="{ data }">
                <span class="font-semibold text-slate-800">{{ formatearMoneda(data.total) }}</span>
              </template>
            </Column>
          </DataTable>
        </div>
      </div>
    </div>
  </div>
</template>
