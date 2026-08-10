/**
 * StockSense - Datos simulados ampliados para el frontend en desarrollo
 * ------------------------------------------------------------------
 * Define datos semilla y funciones de acceso tipo base de datos
 * utilizando localStorage para persistir los cambios entre recargas.
 */

import type {
  CategoryDto,
  MeasurementUnitDto,
  CompanyProductListItemDto,
  CompanyWarehouseListItemDto,
  CompanySupplierListItemDto,
  InventoryStockDto,
  InventoryMovementDto,
} from '@/types'

const STORAGE_PREFIX = 'stocksense_sim_'

export function getStorageItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  const item = localStorage.getItem(STORAGE_PREFIX + key)
  if (!item) {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(fallback))
    return fallback
  }
  try {
    return JSON.parse(item)
  } catch {
    return fallback
  }
}

export function setStorageItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
}

// 1. Categorías Iniciales
export const CATEGORIAS_SEMILLA: CategoryDto[] = [
  { id: 'cat_1', codigo: 'CAT001', nombre: 'Alimentos', descripcion: 'Harinas, granos, enlatados y comestibles secos', activo: true, fechaCreacionUtc: new Date().toISOString() },
  { id: 'cat_2', codigo: 'CAT002', nombre: 'Bebidas', descripcion: 'Sodas, jugos, leches y agua', activo: true, fechaCreacionUtc: new Date().toISOString() },
  { id: 'cat_3', codigo: 'CAT003', nombre: 'Limpieza', descripcion: 'Detergentes, jabones de platos y desinfectantes', activo: true, fechaCreacionUtc: new Date().toISOString() },
  { id: 'cat_4', codigo: 'CAT004', nombre: 'Cuidado Personal', descripcion: 'Jabones de baño, shampoo, desodorantes', activo: true, fechaCreacionUtc: new Date().toISOString() },
  { id: 'cat_5', codigo: 'CAT005', nombre: 'Farmacia', descripcion: 'Medicamentos de venta libre', activo: true, fechaCreacionUtc: new Date().toISOString() }
]

// 2. Unidades de Medida Iniciales
export const UNIDADES_SEMILLA: MeasurementUnitDto[] = [
  { id: 'unit_1', codigo: 'SAC', nombre: 'Sacos', simbolo: 'sac', permiteDecimales: false, activo: true, fechaCreacionUtc: new Date().toISOString() },
  { id: 'unit_2', codigo: 'CJ', nombre: 'Cajas', simbolo: 'cj', permiteDecimales: false, activo: true, fechaCreacionUtc: new Date().toISOString() },
  { id: 'unit_3', codigo: 'UND', nombre: 'Unidades', simbolo: 'und', permiteDecimales: false, activo: true, fechaCreacionUtc: new Date().toISOString() },
  { id: 'unit_4', codigo: 'LB', nombre: 'Libras', simbolo: 'lb', permiteDecimales: true, activo: true, fechaCreacionUtc: new Date().toISOString() }
]

// 3. Almacenes Iniciales
export const ALMACENES_SEMILLA: CompanyWarehouseListItemDto[] = [
  { id: 'wh_1', codigo: 'ALM01', nombre: 'Almacén Central', direccion: 'Av. Juan Pablo Duarte Esq. Calle 10', provincia: 'Santiago', municipio: 'Santiago', esPrincipal: true, activo: true, rowVersion: 'v1' },
  { id: 'wh_2', codigo: 'ALM02', nombre: 'Bodega Norte', direccion: 'Carretera Luperón Km 4', provincia: 'Santiago', municipio: 'Santiago', esPrincipal: false, activo: true, rowVersion: 'v1' },
  { id: 'wh_3', codigo: 'ALM03', nombre: 'Punto de Venta Central', direccion: 'Calle Del Sol #45', provincia: 'Santiago', municipio: 'Santiago', esPrincipal: false, activo: true, rowVersion: 'v1' }
]

// 4. Proveedores Iniciales
export const PROVEEDORES_SEMILLA: CompanySupplierListItemDto[] = [
  { id: 'sup_1', codigo: 'PROV001', nombre: 'Distribuidora Corripio', rnc: '101-00101-2', correo: 'pedidos@corripio.com.do', telefono: '809-567-2000', nombreContacto: 'Manuel Ortiz', activo: true, rowVersion: 'v1' },
  { id: 'sup_2', codigo: 'PROV002', nombre: 'Mercasid S.A.', rnc: '101-00234-5', correo: 'ventas@mercasid.com.do', telefono: '809-540-1000', nombreContacto: 'Elena Martínez', activo: true, rowVersion: 'v1' },
  { id: 'sup_3', codigo: 'PROV003', nombre: 'Almacenes El Encanto', rnc: '102-45678-9', correo: 'mayorista@elencanto.com.do', telefono: '809-582-1111', nombreContacto: 'Roberto Gómez', activo: true, rowVersion: 'v1' }
]

// 5. Productos Iniciales (Mapeados de mockData.ts)
export const PRODUCTOS_SEMILLA: CompanyProductListItemDto[] = [
  {
    id: 'prod_1',
    codigo: 'PRD001',
    codigoBarras: '7460123456001',
    nombre: 'Harina de Trigo',
    categoriaProductoId: 'cat_1',
    categoriaNombre: 'Alimentos',
    unidadMedidaId: 'unit_1',
    unidadNombre: 'Sacos',
    unidadSimbolo: 'sac',
    costo: 250,
    precioVenta: 320,
    stockMinimo: 10,
    stockMaximo: 50,
    puntoReorden: 15,
    activo: true,
    rowVersion: 'v1'
  },
  {
    id: 'prod_2',
    codigo: 'PRD002',
    codigoBarras: '7460123456002',
    nombre: 'Arroz Selecto',
    categoriaProductoId: 'cat_1',
    categoriaNombre: 'Alimentos',
    unidadMedidaId: 'unit_1',
    unidadNombre: 'Sacos',
    unidadSimbolo: 'sac',
    costo: 1100,
    precioVenta: 1450,
    stockMinimo: 15,
    stockMaximo: 80,
    puntoReorden: 20,
    activo: true,
    rowVersion: 'v1'
  },
  {
    id: 'prod_3',
    codigo: 'PRD003',
    codigoBarras: '7460123456003',
    nombre: 'Aceite Vegetal',
    categoriaProductoId: 'cat_1',
    categoriaNombre: 'Alimentos',
    unidadMedidaId: 'unit_2',
    unidadNombre: 'Cajas',
    unidadSimbolo: 'cj',
    costo: 750,
    precioVenta: 980,
    stockMinimo: 8,
    stockMaximo: 40,
    puntoReorden: 12,
    activo: true,
    rowVersion: 'v1'
  },
  {
    id: 'prod_4',
    codigo: 'PRD004',
    codigoBarras: '7460123456004',
    nombre: 'Leche Entera',
    categoriaProductoId: 'cat_2',
    categoriaNombre: 'Bebidas',
    unidadMedidaId: 'unit_2',
    unidadNombre: 'Cajas',
    unidadSimbolo: 'cj',
    costo: 950,
    precioVenta: 1250,
    stockMinimo: 12,
    stockMaximo: 60,
    puntoReorden: 18,
    activo: true,
    rowVersion: 'v1'
  },
  {
    id: 'prod_5',
    codigo: 'PRD005',
    codigoBarras: '7460123456005',
    nombre: 'Refresco Cola 2L',
    categoriaProductoId: 'cat_2',
    categoriaNombre: 'Bebidas',
    unidadMedidaId: 'unit_3',
    unidadNombre: 'Unidades',
    unidadSimbolo: 'und',
    costo: 80,
    precioVenta: 110,
    stockMinimo: 40,
    stockMaximo: 200,
    puntoReorden: 60,
    activo: true,
    rowVersion: 'v1'
  },
  {
    id: 'prod_6',
    codigo: 'PRD006',
    codigoBarras: '7460123456006',
    nombre: 'Café Molido',
    categoriaProductoId: 'cat_2',
    categoriaNombre: 'Bebidas',
    unidadMedidaId: 'unit_4',
    unidadNombre: 'Libras',
    unidadSimbolo: 'lb',
    costo: 180,
    precioVenta: 240,
    stockMinimo: 20,
    stockMaximo: 100,
    puntoReorden: 30,
    activo: true,
    rowVersion: 'v1'
  },
  {
    id: 'prod_7',
    codigo: 'PRD007',
    codigoBarras: '7460123456007',
    nombre: 'Detergente en Polvo',
    categoriaProductoId: 'cat_3',
    categoriaNombre: 'Limpieza',
    unidadMedidaId: 'unit_3',
    unidadNombre: 'Unidades',
    unidadSimbolo: 'und',
    costo: 130,
    precioVenta: 185,
    stockMinimo: 25,
    stockMaximo: 120,
    puntoReorden: 35,
    activo: true,
    rowVersion: 'v1'
  },
  {
    id: 'prod_8',
    codigo: 'PRD008',
    codigoBarras: '7460123456008',
    nombre: 'Jabón de Baño',
    categoriaProductoId: 'cat_4',
    categoriaNombre: 'Cuidado Personal',
    unidadMedidaId: 'unit_3',
    unidadNombre: 'Unidades',
    unidadSimbolo: 'und',
    costo: 45,
    precioVenta: 65,
    stockMinimo: 30,
    stockMaximo: 150,
    puntoReorden: 45,
    activo: true,
    rowVersion: 'v1'
  },
  {
    id: 'prod_9',
    codigo: 'PRD009',
    codigoBarras: '7460123456009',
    nombre: 'Acetaminofén 500mg',
    categoriaProductoId: 'cat_5',
    categoriaNombre: 'Farmacia',
    unidadMedidaId: 'unit_2',
    unidadNombre: 'Cajas',
    unidadSimbolo: 'cj',
    costo: 70,
    precioVenta: 95,
    stockMinimo: 10,
    stockMaximo: 50,
    puntoReorden: 15,
    activo: true,
    rowVersion: 'v1'
  },
  {
    id: 'prod_10',
    codigo: 'PRD010',
    codigoBarras: '7460123456010',
    nombre: 'Azúcar Crema',
    categoriaProductoId: 'cat_1',
    categoriaNombre: 'Alimentos',
    unidadMedidaId: 'unit_1',
    unidadNombre: 'Sacos',
    unidadSimbolo: 'und',
    costo: 900,
    precioVenta: 1180,
    stockMinimo: 12,
    stockMaximo: 60,
    puntoReorden: 18,
    activo: true,
    rowVersion: 'v1'
  }
]

// 6. Existencias Consolidadas Iniciales
export const STOCK_SEMILLA: InventoryStockDto[] = [
  { id: 'stock_1', productoId: 'prod_1', productoCodigo: 'PRD001', productoNombre: 'Harina de Trigo', productoActivo: true, almacenId: 'wh_1', almacenCodigo: 'ALM01', almacenNombre: 'Almacén Central', almacenActivo: true, cantidad: 18, cantidadReservada: 0, cantidadDisponible: 18, costoPromedio: 250, valorInventario: 4500, stockMinimo: 10, puntoReorden: 15, bajoMinimo: false, fechaUltimoMovimientoUtc: new Date().toISOString(), rowVersion: 'v1' },
  { id: 'stock_2', productoId: 'prod_2', productoCodigo: 'PRD002', productoNombre: 'Arroz Selecto', productoActivo: true, almacenId: 'wh_1', almacenCodigo: 'ALM01', almacenNombre: 'Almacén Central', almacenActivo: true, cantidad: 12, cantidadReservada: 0, cantidadDisponible: 12, costoPromedio: 1100, valorInventario: 13200, stockMinimo: 15, puntoReorden: 20, bajoMinimo: true, fechaUltimoMovimientoUtc: new Date().toISOString(), rowVersion: 'v1' },
  { id: 'stock_3', productoId: 'prod_3', productoCodigo: 'PRD003', productoNombre: 'Aceite Vegetal', productoActivo: true, almacenId: 'wh_1', almacenCodigo: 'ALM01', almacenNombre: 'Almacén Central', almacenActivo: true, cantidad: 25, cantidadReservada: 0, cantidadDisponible: 25, costoPromedio: 750, valorInventario: 18750, stockMinimo: 8, puntoReorden: 12, bajoMinimo: false, fechaUltimoMovimientoUtc: new Date().toISOString(), rowVersion: 'v1' },
  { id: 'stock_4', productoId: 'prod_4', productoCodigo: 'PRD004', productoNombre: 'Leche Entera', productoActivo: true, almacenId: 'wh_1', almacenCodigo: 'ALM01', almacenNombre: 'Almacén Central', almacenActivo: true, cantidad: 9, cantidadReservada: 0, cantidadDisponible: 9, costoPromedio: 950, valorInventario: 8550, stockMinimo: 12, puntoReorden: 18, bajoMinimo: true, fechaUltimoMovimientoUtc: new Date().toISOString(), rowVersion: 'v1' },
  { id: 'stock_5', productoId: 'prod_5', productoCodigo: 'PRD005', productoNombre: 'Refresco Cola 2L', productoActivo: true, almacenId: 'wh_1', almacenCodigo: 'ALM01', almacenNombre: 'Almacén Central', almacenActivo: true, cantidad: 80, cantidadReservada: 0, cantidadDisponible: 80, costoPromedio: 80, valorInventario: 6400, stockMinimo: 40, puntoReorden: 60, bajoMinimo: false, fechaUltimoMovimientoUtc: new Date().toISOString(), rowVersion: 'v1' },
  { id: 'stock_6', productoId: 'prod_6', productoCodigo: 'PRD006', productoNombre: 'Café Molido', productoActivo: true, almacenId: 'wh_1', almacenCodigo: 'ALM01', almacenNombre: 'Almacén Central', almacenActivo: true, cantidad: 34, cantidadReservada: 0, cantidadDisponible: 34, costoPromedio: 180, valorInventario: 6120, stockMinimo: 20, puntoReorden: 30, bajoMinimo: false, fechaUltimoMovimientoUtc: new Date().toISOString(), rowVersion: 'v1' },
  { id: 'stock_7', productoId: 'prod_7', productoCodigo: 'PRD007', productoNombre: 'Detergente en Polvo', productoActivo: true, almacenId: 'wh_1', almacenCodigo: 'ALM01', almacenNombre: 'Almacén Central', almacenActivo: true, cantidad: 40, cantidadReservada: 0, cantidadDisponible: 40, costoPromedio: 130, valorInventario: 5200, stockMinimo: 25, puntoReorden: 35, bajoMinimo: false, fechaUltimoMovimientoUtc: new Date().toISOString(), rowVersion: 'v1' },
  { id: 'stock_8', productoId: 'prod_8', productoCodigo: 'PRD008', productoNombre: 'Jabón de Baño', productoActivo: true, almacenId: 'wh_1', almacenCodigo: 'ALM01', almacenNombre: 'Almacén Central', almacenActivo: true, cantidad: 55, cantidadReservada: 0, cantidadDisponible: 55, costoPromedio: 45, valorInventario: 2475, stockMinimo: 30, puntoReorden: 45, bajoMinimo: false, fechaUltimoMovimientoUtc: new Date().toISOString(), rowVersion: 'v1' },
  { id: 'stock_9', productoId: 'prod_9', productoCodigo: 'PRD009', productoNombre: 'Acetaminofén 500mg', productoActivo: true, almacenId: 'wh_1', almacenCodigo: 'ALM01', almacenNombre: 'Almacén Central', almacenActivo: true, cantidad: 14, cantidadReservada: 0, cantidadDisponible: 14, costoPromedio: 70, valorInventario: 980, stockMinimo: 10, puntoReorden: 15, bajoMinimo: false, fechaUltimoMovimientoUtc: new Date().toISOString(), rowVersion: 'v1' },
  { id: 'stock_10', productoId: 'prod_10', productoCodigo: 'PRD010', productoNombre: 'Azúcar Crema', productoActivo: true, almacenId: 'wh_1', almacenCodigo: 'ALM01', almacenNombre: 'Almacén Central', almacenActivo: true, cantidad: 22, cantidadReservada: 0, cantidadDisponible: 22, costoPromedio: 900, valorInventario: 19800, stockMinimo: 12, puntoReorden: 18, bajoMinimo: false, fechaUltimoMovimientoUtc: new Date().toISOString(), rowVersion: 'v1' }
]

// 7. Base de datos simulada activa
export const dbMock = {
  getCategorias: () => getStorageItem('categorias', CATEGORIAS_SEMILLA),
  saveCategorias: (items: CategoryDto[]) => setStorageItem('categorias', items),

  getUnidades: () => getStorageItem('unidades', UNIDADES_SEMILLA),
  saveUnidades: (items: MeasurementUnitDto[]) => setStorageItem('unidades', items),

  getAlmacenes: () => getStorageItem('almacenes', ALMACENES_SEMILLA),
  saveAlmacenes: (items: CompanyWarehouseListItemDto[]) => setStorageItem('almacenes', items),

  getProveedores: () => getStorageItem('proveedores', PROVEEDORES_SEMILLA),
  saveProveedores: (items: CompanySupplierListItemDto[]) => setStorageItem('proveedores', items),

  getProductos: () => getStorageItem('productos', PRODUCTOS_SEMILLA),
  saveProductos: (items: CompanyProductListItemDto[]) => setStorageItem('productos', items),

  getStock: () => getStorageItem('stock', STOCK_SEMILLA),
  saveStock: (items: InventoryStockDto[]) => setStorageItem('stock', items),

  getMovements: () => getStorageItem('movements', [] as InventoryMovementDto[]),
  saveMovements: (items: InventoryMovementDto[]) => setStorageItem('movements', items),
  
  getVentas: () => getStorageItem('ventas_reg', [] as any[]),
  saveVentas: (items: any[]) => setStorageItem('ventas_reg', items),

  getCompras: () => getStorageItem('compras_reg', [] as any[]),
  saveCompras: (items: any[]) => setStorageItem('compras_reg', items),

  getTransferencias: () => getStorageItem('transfers_reg', [] as any[]),
  saveTransferencias: (items: any[]) => setStorageItem('transfers_reg', items),

  getDevoluciones: () => getStorageItem('returns_reg', [] as any[]),
  saveDevoluciones: (items: any[]) => setStorageItem('returns_reg', items),

  getAlertas: () => getStorageItem('alertas_reg', [] as any[]),
  saveAlertas: (items: any[]) => setStorageItem('alertas_reg', items),

  getNotificaciones: () => getStorageItem('notifications_reg', [] as any[]),
  saveNotificaciones: (items: any[]) => setStorageItem('notifications_reg', items),
}
