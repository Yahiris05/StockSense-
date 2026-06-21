/**
 * StockSense - Datos simulados en memoria
 * --------------------------------------------------------------
 * Catalogo inicial de productos de un negocio PYME tipico (colmado /
 * minimarket). Los valores estan pensados para que las dos estrategias
 * de prediccion arrojen resultados interesantes y para que algunos
 * productos queden cerca del umbral de stock bajo.
 */

import type { Producto, Venta } from '@/types'

/** Catalogo base de productos. */
export const PRODUCTOS_INICIALES: Producto[] = [
  {
    id: 1,
    nombre: 'Harina de Trigo',
    categoria: 'Alimentos',
    unidad: 'sacos',
    stock: 18,
    stockMinimo: 10,
    precio: 320,
    ventaMensualPromedio: 45,
  },
  {
    id: 2,
    nombre: 'Arroz Selecto',
    categoria: 'Alimentos',
    unidad: 'sacos',
    stock: 12,
    stockMinimo: 15,
    precio: 1450,
    ventaMensualPromedio: 60,
  },
  {
    id: 3,
    nombre: 'Aceite Vegetal',
    categoria: 'Alimentos',
    unidad: 'cajas',
    stock: 25,
    stockMinimo: 8,
    precio: 980,
    ventaMensualPromedio: 30,
  },
  {
    id: 4,
    nombre: 'Leche Entera',
    categoria: 'Bebidas',
    unidad: 'cajas',
    stock: 9,
    stockMinimo: 12,
    precio: 1250,
    ventaMensualPromedio: 120,
  },
  {
    id: 5,
    nombre: 'Refresco Cola 2L',
    categoria: 'Bebidas',
    unidad: 'unidades',
    stock: 80,
    stockMinimo: 40,
    precio: 110,
    ventaMensualPromedio: 220,
  },
  {
    id: 6,
    nombre: 'Cafe Molido',
    categoria: 'Bebidas',
    unidad: 'libras',
    stock: 34,
    stockMinimo: 20,
    precio: 240,
    ventaMensualPromedio: 95,
  },
  {
    id: 7,
    nombre: 'Detergente en Polvo',
    categoria: 'Limpieza',
    unidad: 'unidades',
    stock: 40,
    stockMinimo: 25,
    precio: 185,
    ventaMensualPromedio: 70,
  },
  {
    id: 8,
    nombre: 'Jabon de Bano',
    categoria: 'Cuidado Personal',
    unidad: 'unidades',
    stock: 55,
    stockMinimo: 30,
    precio: 65,
    ventaMensualPromedio: 140,
  },
  {
    id: 9,
    nombre: 'Acetaminofen 500mg',
    categoria: 'Farmacia',
    unidad: 'cajas',
    stock: 14,
    stockMinimo: 10,
    precio: 95,
    ventaMensualPromedio: 50,
  },
  {
    id: 10,
    nombre: 'Azucar Crema',
    categoria: 'Alimentos',
    unidad: 'sacos',
    stock: 22,
    stockMinimo: 12,
    precio: 1180,
    ventaMensualPromedio: 38,
  },
]

/**
 * Ventas sembradas para que el Dashboard y el historial del dia no
 * inicien vacios. Estas ventas se procesan al arrancar el store, por
 * lo que el stock del catalogo se ajusta automaticamente.
 */
export interface VentaSemilla {
  productoId: number
  cantidad: number
}

export const VENTAS_SEMILLA: VentaSemilla[] = [
  { productoId: 5, cantidad: 12 },
  { productoId: 8, cantidad: 9 },
  { productoId: 4, cantidad: 3 },
  { productoId: 1, cantidad: 5 },
  { productoId: 6, cantidad: 7 },
]

/** Clona el catalogo base para no mutar las constantes del modulo. */
export function clonarProductos(): Producto[] {
  return PRODUCTOS_INICIALES.map((p) => ({ ...p }))
}

/** Lista vacia tipada de ventas (historial del dia). */
export function crearHistorialVacio(): Venta[] {
  return []
}
