/**
 * StockSense - Utilidades de formato
 * --------------------------------------------------------------
 * Helpers de presentacion reutilizables en las vistas.
 */

/** Formatea un numero como moneda dominicana (RD$). */
export function formatearMoneda(valor: number): string {
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    maximumFractionDigits: 0,
  }).format(valor)
}

/** Formatea un numero entero con separadores de miles. */
export function formatearNumero(valor: number): string {
  return new Intl.NumberFormat('es-DO').format(valor)
}

/** Formatea una hora corta (HH:mm) para el historial de ventas. */
export function formatearHora(fecha: Date): string {
  return new Intl.DateTimeFormat('es-DO', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(fecha)
}
