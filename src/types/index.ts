/**
 * StockSense - Modelos de dominio (TypeScript estricto)
 * --------------------------------------------------------------
 * Define las interfaces centrales del prototipo. Mantener el tipado
 * fuerte aqui garantiza que toda la aplicacion (vistas, store y
 * patrones de diseno) compartan una unica fuente de verdad.
 */

/** Categorias usadas por los negocios PYME del caso StockSense. */
export type CategoriaProducto =
  | 'Alimentos'
  | 'Bebidas'
  | 'Limpieza'
  | 'Cuidado Personal'
  | 'Farmacia'

/**
 * Producto del inventario.
 * `ventaMensualPromedio` representa el historico que alimenta a las
 * estrategias de prediccion (Patron Estrategia).
 */
export interface Producto {
  id: number
  nombre: string
  categoria: CategoriaProducto
  /** Unidad de medida legible (unidades, kg, litros, cajas...). */
  unidad: string
  /** Existencia actual en inventario. */
  stock: number
  /** Umbral por debajo del cual se considera "stock bajo". */
  stockMinimo: number
  /** Precio de venta unitario en RD$. */
  precio: number
  /** Promedio de unidades vendidas por mes (dato historico). */
  ventaMensualPromedio: number
}

/** Venta registrada en el historial del dia. */
export interface Venta {
  id: number
  productoId: number
  productoNombre: string
  cantidad: number
  precioUnitario: number
  /** cantidad * precioUnitario, calculado al registrar. */
  total: number
  fecha: Date
}

/** Severidad de una alerta, alineada con las severidades de PrimeVue. */
export type NivelAlerta = 'success' | 'info' | 'warn' | 'error'

/** Alerta generada de forma reactiva (Patron Observador). */
export interface Alerta {
  id: number
  tipo: NivelAlerta
  titulo: string
  mensaje: string
  fecha: Date
}

/* --------------------------------------------------------------
 * Patron Estrategia: contratos de prediccion de demanda
 * ------------------------------------------------------------ */

/** Resultado producido por una estrategia de prediccion. */
export interface ResultadoPrediccion {
  productoId: number
  /** Unidades estimadas de demanda para el proximo periodo. */
  demandaPredicha: number
  /** Unidades recomendadas a comprar para cubrir la demanda. */
  cantidadRecomendada: number
  /** Texto legible de la recomendacion automatica de compra. */
  recomendacion: string
  /** Nivel de confianza del modelo (0-100). */
  confianza: number
}

/**
 * Contrato comun de todas las estrategias de prediccion.
 * El modulo de Predicciones depende de esta abstraccion y no de
 * implementaciones concretas, permitiendo intercambiar el algoritmo
 * en tiempo de ejecucion sin modificar la vista.
 */
export interface EstrategiaPrediccion {
  readonly id: string
  readonly nombre: string
  readonly descripcion: string
  /** Calcula la prediccion para un producto dado. */
  predecir(producto: Producto): ResultadoPrediccion
}
