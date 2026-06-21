/**
 * StockSense - Patron Observador (Observer Pattern)
 * --------------------------------------------------------------
 * Implementacion generica y tipada de Sujeto/Observador.
 *
 * Cuando se registra una venta, el `Sujeto` notifica a todos sus
 * observadores suscritos. Cada observador reacciona de forma
 * independiente (reducir inventario, generar alertas, actualizar
 * estadisticas) sin que el modulo de ventas conozca esas
 * responsabilidades. Esto reduce el acoplamiento entre modulos,
 * tal como se documento en la actividad de patrones de diseno.
 */

import type { Producto, Venta } from '@/types'

/** Datos que viajan en el evento "venta registrada". */
export interface EventoVentaRegistrada {
  venta: Venta
  producto: Producto
  /** true cuando la venta es parte de la siembra inicial de datos. */
  esSiembra?: boolean
}

/** Contrato de un observador generico. */
export interface Observador<T> {
  /** Identificador unico, util para desuscribir. */
  readonly id: string
  /** Reaccion del observador ante una notificacion. */
  actualizar(evento: T): void
}

/**
 * Sujeto observable generico.
 * Mantiene la lista de observadores y los notifica en el orden de
 * suscripcion (importante: el inventario debe actualizarse antes de
 * que las alertas evaluen el stock resultante).
 */
export class Sujeto<T> {
  private observadores: Observador<T>[] = []

  /** Suscribe un observador (idempotente por id). */
  suscribir(observador: Observador<T>): void {
    if (this.observadores.some((o) => o.id === observador.id)) return
    this.observadores.push(observador)
  }

  /** Elimina un observador por su id. */
  desuscribir(id: string): void {
    this.observadores = this.observadores.filter((o) => o.id !== id)
  }

  /** Notifica el evento a todos los observadores en orden. */
  notificar(evento: T): void {
    for (const observador of this.observadores) {
      observador.actualizar(evento)
    }
  }

  /** Cantidad de observadores activos (uso informativo/diagnostico). */
  get totalObservadores(): number {
    return this.observadores.length
  }
}

/**
 * Sujeto global del evento de venta registrada.
 * El store se encarga de suscribir los observadores concretos.
 */
export const ventaSubject = new Sujeto<EventoVentaRegistrada>()
