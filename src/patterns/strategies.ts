/**
 * StockSense - Patron Estrategia (Strategy Pattern)
 * --------------------------------------------------------------
 * Define varias estrategias intercambiables para predecir la demanda
 * de un producto y recomendar la compra. El modulo de Predicciones
 * selecciona la estrategia en tiempo de ejecucion mediante un Dropdown,
 * y la columna "Demanda Predicha" + las recomendaciones se recalculan
 * sin modificar la logica de la vista.
 */

import type { EstrategiaPrediccion, Producto, ResultadoPrediccion } from '@/types'

/** Genera el texto legible de la recomendacion de compra. */
function construirRecomendacion(producto: Producto, cantidad: number): string {
  if (cantidad <= 0) {
    return `Inventario suficiente · no se requiere compra`
  }
  return `Comprar ${cantidad} ${producto.unidad} de ${producto.nombre}`
}

/**
 * Estrategia A: Promedio Historico Lineal.
 * Proyecta la demanda como el promedio mensual historico (modelo
 * simple y conservador). La compra recomendada cubre la demanda mas
 * el stock minimo de seguridad, descontando lo que ya hay en bodega.
 */
export class EstrategiaPromedioLineal implements EstrategiaPrediccion {
  readonly id = 'promedio-lineal'
  readonly nombre = 'Promedio Historico Lineal'
  readonly descripcion =
    'Modelo conservador: proyecta la demanda usando el promedio mensual de ventas, sin ajustes de tendencia.'

  predecir(producto: Producto): ResultadoPrediccion {
    const ventaProm = producto.ventaMensualPromedio || 0
    const demandaPredicha = Math.round(ventaProm)
    const cantidadRecomendada = Math.max(
      0,
      Math.round(demandaPredicha + producto.stockMinimo - producto.stock),
    )

    return {
      productoId: producto.id,
      demandaPredicha,
      cantidadRecomendada,
      recomendacion: construirRecomendacion(producto, cantidadRecomendada),
      confianza: 68,
    }
  }
}

/**
 * Estrategia B: Algoritmo Predictivo IA (Simulado).
 * Modelo mas agresivo que ajusta el promedio historico con factores
 * de tendencia y estacionalidad por categoria. Produce numeros
 * visiblemente distintos a la estrategia lineal e incorpora un colchon
 * de seguridad mayor. La logica es deterministica (depende solo de los
 * datos del producto) para que el prototipo sea reproducible.
 */
export class EstrategiaIASimulada implements EstrategiaPrediccion {
  readonly id = 'ia-simulada'
  readonly nombre = 'Algoritmo Predictivo IA (Simulado)'
  readonly descripcion =
    'Modelo inteligente: ajusta el historico con tendencia de crecimiento y estacionalidad por categoria.'

  /** Factor de estacionalidad por categoria (demanda proyectada). */
  private factorEstacional(producto: Producto): number {
    const factores: Record<string, number> = {
      Alimentos: 1.18,
      Bebidas: 1.32,
      Limpieza: 1.08,
      'Cuidado Personal': 1.12,
      Farmacia: 1.22,
    }
    return factores[producto.categoria] ?? 1.15
  }

  predecir(producto: Producto): ResultadoPrediccion {
    const ventaProm = producto.ventaMensualPromedio || 0
    // Tendencia de crecimiento simulada: productos de alta rotacion
    // (mayor venta mensual) reciben un empuje adicional.
    const factorTendencia = ventaProm >= 100 ? 1.15 : 1.07
    const demandaPredicha = Math.round(
      ventaProm * this.factorEstacional(producto) * factorTendencia,
    )

    // Colchon de seguridad del 15% sobre la demanda proyectada.
    const cantidadRecomendada = Math.max(
      0,
      Math.round(demandaPredicha * 1.15 + producto.stockMinimo - producto.stock),
    )

    return {
      productoId: producto.id,
      demandaPredicha,
      cantidadRecomendada,
      recomendacion: construirRecomendacion(producto, cantidadRecomendada),
      confianza: 91,
    }
  }
}

/**
 * Registro de estrategias disponibles. Agregar una nueva estrategia
 * es tan simple como crear la clase e incluirla en este arreglo: ni
 * la vista ni el store necesitan cambios (principio Abierto/Cerrado).
 */
export const ESTRATEGIAS: EstrategiaPrediccion[] = [
  new EstrategiaPromedioLineal(),
  new EstrategiaIASimulada(),
]

/** Obtiene una estrategia por id; usa la primera como fallback. */
export function obtenerEstrategia(id: string): EstrategiaPrediccion {
  return ESTRATEGIAS.find((e) => e.id === id) ?? ESTRATEGIAS[0]
}
