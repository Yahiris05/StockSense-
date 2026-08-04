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

/** Formatea una fecha corta (DD/MM/YYYY HH:mm). */
export function formatDate(fecha: string | Date): string {
  if (!fecha) return '-'
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha
  return new Intl.DateTimeFormat('es-DO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}
