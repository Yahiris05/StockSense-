/**
 * StockSense - Store reactivo en memoria (singleton)
 * --------------------------------------------------------------
 * Centraliza el estado de la aplicacion usando la reactividad de Vue.
 * Aqui se integran los dos patrones de diseno del prototipo:
 *
 *  - Patron Observador: al registrar una venta se notifica al
 *    `ventaSubject`. Tres observadores reaccionan de forma
 *    independiente (inventario, alertas y estadisticas) sin que la
 *    accion de venta conozca esas responsabilidades.
 *
 *  - Patron Estrategia: las predicciones de demanda se calculan con la
 *    estrategia activa, intercambiable en tiempo de ejecucion.
 *
 * El estado vive a nivel de modulo, por lo que todas las vistas
 * comparten la misma instancia (patron singleton sencillo).
 */

import { computed, reactive, ref } from 'vue'
import type { Alerta, EstrategiaPrediccion, Producto, ResultadoPrediccion, Venta } from '@/types'
import { clonarProductos, crearHistorialVacio, VENTAS_SEMILLA } from '@/data/mockData'
import { ventaSubject, type EventoVentaRegistrada, type Observador } from '@/patterns/observer'
import { ESTRATEGIAS, obtenerEstrategia } from '@/patterns/strategies'

/* --------------------------------------------------------------
 * Estado reactivo
 * ------------------------------------------------------------ */

const productos = reactive<Producto[]>(clonarProductos())
const ventas = ref<Venta[]>(crearHistorialVacio())
const alertas = ref<Alerta[]>([])

/** Unidades vendidas hoy por producto (alimenta el grafico del Dashboard). */
const unidadesVendidasPorProducto = reactive<Record<string | number, number>>({})

/** Estrategia de prediccion seleccionada actualmente. */
const estrategiaActivaId = ref<string>(ESTRATEGIAS[0].id)

/* --------------------------------------------------------------
 * Contadores para ids incrementales (simulan autoincrement de BD)
 * ------------------------------------------------------------ */

let ventaSeq = 0
let alertaSeq = 0

/* --------------------------------------------------------------
 * Patron Observador: definicion de observadores concretos
 * ------------------------------------------------------------ */

/** Observador 1: reduce el stock del producto vendido. */
const observadorInventario: Observador<EventoVentaRegistrada> = {
  id: 'inventario',
  actualizar({ producto, venta }) {
    producto.stock = Math.max(0, producto.stock - venta.cantidad)
  },
}

/** Observador 2: evalua el stock resultante y genera alertas. */
const observadorAlertas: Observador<EventoVentaRegistrada> = {
  id: 'alertas',
  actualizar({ producto }) {
    if (producto.stock === 0) {
      registrarAlerta({
        tipo: 'error',
        titulo: 'Producto agotado',
        mensaje: `${producto.nombre} se quedo sin existencias.`,
      })
    } else if (producto.stock <= producto.stockMinimo) {
      registrarAlerta({
        tipo: 'warn',
        titulo: 'Stock bajo',
        mensaje: `${producto.nombre} bajo a ${producto.stock} ${producto.unidad} (minimo: ${producto.stockMinimo}).`,
      })
    }
  },
}

/** Observador 3: acumula estadisticas de ventas para el Dashboard. */
const observadorEstadisticas: Observador<EventoVentaRegistrada> = {
  id: 'estadisticas',
  actualizar({ producto, venta }) {
    const actual = unidadesVendidasPorProducto[producto.id] ?? 0
    unidadesVendidasPorProducto[producto.id] = actual + venta.cantidad
  },
}

// El orden importa: primero inventario (actualiza stock), luego alertas
// (evalua el stock ya reducido) y por ultimo estadisticas.
ventaSubject.suscribir(observadorInventario)
ventaSubject.suscribir(observadorAlertas)
ventaSubject.suscribir(observadorEstadisticas)

/* --------------------------------------------------------------
 * Acciones
 * ------------------------------------------------------------ */

/** Agrega una alerta al historial reactivo. */
function registrarAlerta(datos: Omit<Alerta, 'id' | 'fecha'>): void {
  alertas.value.unshift({
    id: ++alertaSeq,
    fecha: new Date(),
    ...datos,
  })
}

/**
 * Registra una venta: crea la transaccion, la agrega al historial y
 * dispara el evento del Patron Observador para los efectos secundarios.
 * Devuelve la venta creada o `null` si los datos son invalidos.
 */
function registrarVenta(
  productoId: number,
  cantidad: number,
  precioUnitario: number,
): Venta | null {
  const producto = productos.find((p) => p.id === productoId)
  if (!producto || cantidad <= 0 || precioUnitario < 0) return null

  const venta: Venta = {
    id: ++ventaSeq,
    productoId: producto.id,
    productoNombre: producto.nombre,
    cantidad,
    precioUnitario,
    total: cantidad * precioUnitario,
    fecha: new Date(),
  }

  // 1) Accion principal: almacenar la transaccion.
  ventas.value.unshift(venta)

  // 2) Notificar a los observadores (inventario, alertas, estadisticas).
  ventaSubject.notificar({ venta, producto })

  return venta
}

/** Cambia la estrategia de prediccion activa (Patron Estrategia). */
function setEstrategia(id: string): void {
  estrategiaActivaId.value = id
}

/** Reinicia inventario, ventas y alertas a su estado inicial. */
function reiniciarDatos(): void {
  const base = clonarProductos()
  productos.splice(0, productos.length, ...base)
  ventas.value = []
  alertas.value = []
  for (const key of Object.keys(unidadesVendidasPorProducto)) {
    delete unidadesVendidasPorProducto[Number(key)]
  }
  sembrarVentasIniciales()
}

/** Procesa las ventas semilla para que el prototipo no inicie vacio. */
function sembrarVentasIniciales(): void {
  for (const semilla of VENTAS_SEMILLA) {
    const producto = productos.find((p) => p.id === semilla.productoId)
    if (!producto) continue
    const pid = typeof producto.id === 'string' ? parseInt(producto.id, 10) || 0 : producto.id
    registrarVenta(pid, semilla.cantidad, producto.precio)
  }
}

/* --------------------------------------------------------------
 * Getters derivados (computed)
 * ------------------------------------------------------------ */

/** Estrategia de prediccion actualmente seleccionada. */
const estrategiaActiva = computed<EstrategiaPrediccion>(() =>
  obtenerEstrategia(estrategiaActivaId.value),
)

/** Predicciones recalculadas reactivamente segun la estrategia activa. */
const predicciones = computed<ResultadoPrediccion[]>(() =>
  productos.map((p) => estrategiaActiva.value.predecir(p)),
)

/** Productos cuyo stock esta en o por debajo del minimo. */
const productosStockBajo = computed<Producto[]>(() =>
  productos.filter((p) => p.stock <= p.stockMinimo),
)

/** Ventas del dia (en este prototipo, todo el historial es "hoy"). */
const ventasDeHoy = computed<Venta[]>(() => ventas.value)

/** Total facturado en el dia (RD$). */
const totalFacturadoHoy = computed<number>(() =>
  ventas.value.reduce((acc, v) => acc + v.total, 0),
)

/** Valor total del inventario actual (RD$). */
const valorInventario = computed<number>(() =>
  productos.reduce((acc, p) => acc + p.stock * p.precio, 0),
)

/** Unidades totales vendidas hoy. */
const unidadesVendidasHoy = computed<number>(() =>
  Object.values(unidadesVendidasPorProducto).reduce((acc, n) => acc + n, 0),
)

// Sembrar datos iniciales una sola vez al cargar el modulo.
sembrarVentasIniciales()

/* --------------------------------------------------------------
 * Composable de acceso al store (misma instancia para toda la app)
 * ------------------------------------------------------------ */

export function useStore() {
  return {
    // estado
    productos,
    ventas,
    alertas,
    unidadesVendidasPorProducto,
    estrategiaActivaId,
    estrategias: ESTRATEGIAS,
    // acciones
    registrarVenta,
    setEstrategia,
    reiniciarDatos,
    // getters
    estrategiaActiva,
    predicciones,
    productosStockBajo,
    ventasDeHoy,
    totalFacturadoHoy,
    valorInventario,
    unidadesVendidasHoy,
  }
}
