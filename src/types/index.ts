/**
 * StockSense - Tipos y DTOs de TypeScript
 * --------------------------------------------------------------
 * Definición exhaustiva de interfaces y tipos de datos alineados
 * con los DTOs de la API REST de StockSense (.NET 9).
 */

/* --------------------------------------------------------------
 * 1. GENERALES Y PAGINACIÓN
 * ------------------------------------------------------------ */

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface CatalogQueryDto {
  search?: string
  activo?: boolean
  page?: number
  pageSize?: number
}

export interface ChangeCatalogStatusRequestDto {
  activo: boolean
}

/* --------------------------------------------------------------
 * 2. AUTENTICACIÓN Y SEGURIDAD (`api/auth`)
 * ------------------------------------------------------------ */

export interface LoginRequestDto {
  identificador: string
  password: string
}

export interface EmpresaDisponibleDto {
  empresaId: string
  nombreComercial: string
  esPropietario?: boolean
  roles?: string[]
}

export interface ContextoAccesoDisponibleDto {
  accesoPlataforma: boolean
  empresas: EmpresaDisponibleDto[]
}

export interface SesionDto {
  accessToken: string
  accessTokenExpiraUtc: string
  refreshToken: string
  refreshTokenExpiraUtc: string
  contexto: 'Plataforma' | 'Empresa' | string
  empresaId?: string | null
  roles: string[]
  permisos: string[]
}

export interface UsuarioAutenticadoDto {
  id: string
  nombreUsuario: string
  nombre: string
  apellido: string
  correo: string
  debeCambiarPassword: boolean
  mfaHabilitado: boolean
}

export interface LoginResponseDto {
  usuario: UsuarioAutenticadoDto
  requiereSeleccionContexto: boolean
  tokenSeleccionContexto?: string | null
  tokenSeleccionExpiraUtc?: string | null
  contextosDisponibles?: ContextoAccesoDisponibleDto | null
  sesion?: SesionDto | null
}

export interface SeleccionarContextoRequestDto {
  tokenSeleccionContexto: string
  contexto: 'Plataforma' | 'Empresa' | string
  empresaId?: string | null
}

export interface RefreshTokenRequestDto {
  refreshToken: string
}

export interface RefreshTokenResponseDto {
  sesion: SesionDto
}

export interface LogoutRequestDto {
  refreshToken: string
}

export interface CurrentUserDto {
  usuarioId: string
  nombreUsuario: string
  nombreCompleto: string
  correo: string
  contexto: string
  empresaId?: string | null
  roles: string[]
  permisos: string[]
  debeCambiarPassword?: boolean
}

export interface ForgotPasswordRequestDto {
  email: string
}

export interface ResetPasswordRequestDto {
  token: string
  newPassword: string
  confirmNewPassword: string
}

export interface ChangePasswordRequestDto {
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
}

export interface ConfirmEmailRequestDto {
  token: string
}

export interface UserSessionDto {
  sesionId: string
  contexto: string
  empresaId?: string | null
  empresaNombre?: string | null
  ipAddress?: string | null
  userAgent?: string | null
  fechaCreacionUtc: string
  ultimoUsoUtc?: string | null
  expiraUtc: string
  estaActiva: boolean
}

/* --------------------------------------------------------------
 * 3. GESTIÓN DE PLATAFORMA (`api/platform/*`)
 * ------------------------------------------------------------ */

// Tipos de Negocio (`api/platform/business-types`)
export interface BusinessTypeDto {
  id: string
  codigo: string
  nombre: string
  descripcion?: string | null
}

export interface BusinessTypeListItemDto {
  id: string
  codigo: string
  nombre: string
  descripcion?: string | null
  activo: boolean
  empresasCount: number
  fechaCreacionUtc: string
}

export interface BusinessTypeDetailDto extends BusinessTypeListItemDto {
  fechaActualizacionUtc?: string | null
  creadoPorUsuarioId?: string | null
  actualizadoPorUsuarioId?: string | null
}

export interface BusinessTypeQueryDto {
  search?: string
  activo?: boolean
  page?: number
  pageSize?: number
}

export interface CreateBusinessTypeRequestDto {
  codigo: string
  nombre: string
  descripcion?: string
}

export interface UpdateBusinessTypeRequestDto {
  nombre: string
  descripcion?: string
}

export interface ChangeBusinessTypeStatusRequestDto {
  activo: boolean
}

// Empresas de Plataforma (`api/platform/companies`)
export interface CompanyQueryDto {
  search?: string
  estado?: number
  tipoNegocioId?: string
  page?: number
  pageSize?: number
}

export interface CompanyListItemDto {
  id: string
  nombreComercial: string
  razonSocial?: string | null
  rnc?: string | null
  correo: string
  telefono?: string | null
  tipoNegocioId: string
  tipoNegocioNombre: string
  pais: string
  provincia?: string | null
  municipio?: string | null
  moneda: string
  estado: number // 1 = Pendiente, 2 = Activa, 3 = Suspendida, 4 = Inactiva
  fechaCreacionUtc: string
}

export interface CompanyDetailDto extends CompanyListItemDto {
  zonaHoraria: string
  fechaActualizacionUtc?: string | null
}

export interface CreateCompanyRequestDto {
  nombreComercial: string
  correo: string
  tipoNegocioId: string
  razonSocial?: string
  rnc?: string
  telefono?: string
  pais?: string
  provincia?: string
  municipio?: string
  moneda?: string
  zonaHoraria?: string
}

export interface UpdateCompanyRequestDto {
  nombreComercial: string
  correo: string
  tipoNegocioId: string
  razonSocial?: string
  rnc?: string
  telefono?: string
  pais: string
  provincia?: string
  municipio?: string
  moneda: string
  zonaHoraria: string
}

export interface ChangeCompanyStatusRequestDto {
  estado: number // 2 = Activa, 3 = Suspendida
}

// Usuarios de Plataforma (`api/platform/users`)
export interface PlatformUserQueryDto {
  search?: string
  estado?: number
  rolId?: string
  page?: number
  pageSize?: number
}

export interface PlatformUserRoleDto {
  id: string
  codigo: string
  nombre: string
  descripcion?: string | null
  esSistema: boolean
}

export interface PlatformUserListItemDto {
  id: string
  nombreUsuario: string
  nombre: string
  apellido: string
  nombreCompleto: string
  correo: string
  estado: number // 1 = Pendiente, 2 = Activo, 3 = Bloqueado, 4 = Inactivo
  correoVerificado: boolean
  debeCambiarPassword: boolean
  mfaHabilitado: boolean
  intentosFallidos: number
  bloqueadoHastaUtc?: string | null
  ultimoAccesoUtc?: string | null
  roles: string[]
  fechaCreacionUtc: string
}

export interface PlatformUserDetailDto extends PlatformUserListItemDto {
  rolesDetalle?: PlatformUserRoleDto[]
  fechaActualizacionUtc?: string | null
}

export interface CreatePlatformUserRequestDto {
  nombreUsuario: string
  nombre: string
  apellido: string
  correo: string
  passwordTemporal: string
  rolIds: string[]
  activarInmediatamente?: boolean
}

export interface UpdatePlatformUserRequestDto {
  nombreUsuario: string
  nombre: string
  apellido: string
  correo: string
}

export interface ChangePlatformUserStatusRequestDto {
  estado: number
}

export interface AssignPlatformRolesRequestDto {
  rolIds: string[]
}

// Roles de Plataforma (`api/platform/roles`)
export interface PlatformPermissionDto {
  id: string
  codigo: string
  nombre: string
  modulo: string
  descripcion?: string | null
  activo: boolean
}

export interface PlatformRoleListItemDto {
  id: string
  codigo: string
  nombre: string
  descripcion?: string | null
  esSistema: boolean
  activo: boolean
  cantidadUsuarios: number
  cantidadPermisos: number
  fechaCreacionUtc: string
}

export interface PlatformRoleDetailDto extends PlatformRoleListItemDto {
  permisos: PlatformPermissionDto[]
  fechaActualizacionUtc?: string | null
}

export interface PlatformRoleQueryDto {
  search?: string
  activo?: boolean
  esSistema?: boolean
  page?: number
  pageSize?: number
}

export interface CreatePlatformRoleRequestDto {
  codigo: string
  nombre: string
  descripcion?: string
  permisoIds: string[]
}

export interface UpdatePlatformRoleRequestDto {
  nombre: string
  descripcion?: string
}

export interface ChangePlatformRoleStatusRequestDto {
  activo: boolean
}

export interface AssignPlatformRolePermissionsRequestDto {
  permisoIds: string[]
}

/* --------------------------------------------------------------
 * 4. CATÁLOGOS Y CONFIGURACIÓN DE EMPRESA (`api/company/*`)
 * ------------------------------------------------------------ */

// Categorías (`api/company/categories`)
export interface CategoryDto {
  id: string
  codigo: string
  nombre: string
  descripcion?: string | null
  activo: boolean
  fechaCreacionUtc: string
  fechaActualizacionUtc?: string | null
}

export interface CreateCategoryRequestDto {
  codigo: string
  nombre: string
  descripcion?: string
}

export interface UpdateCategoryRequestDto {
  nombre: string
  descripcion?: string
}

// Unidades de Medida (`api/company/measurement-units`)
export interface MeasurementUnitDto {
  id: string
  codigo: string
  nombre: string
  simbolo: string
  permiteDecimales: boolean
  activo: boolean
  fechaCreacionUtc: string
  fechaActualizacionUtc?: string | null
}

export interface CreateMeasurementUnitRequestDto {
  codigo: string
  nombre: string
  simbolo: string
  permiteDecimales: boolean
}

export interface UpdateMeasurementUnitRequestDto {
  nombre: string
  simbolo: string
  permiteDecimales: boolean
}

// Productos (`api/company/products`)
export interface CompanyProductQueryDto {
  search?: string
  activo?: boolean
  categoriaProductoId?: string
  unidadMedidaId?: string
  codigoBarras?: string
  page?: number
  pageSize?: number
}

export interface CompanyProductListItemDto {
  id: string
  codigo: string
  codigoBarras?: string | null
  nombre: string
  categoriaProductoId: string
  categoriaNombre: string
  unidadMedidaId: string
  unidadNombre: string
  unidadSimbolo: string
  costo: number
  precioVenta: number
  stockMinimo: number
  stockMaximo?: number | null
  puntoReorden?: number | null
  activo: boolean
  rowVersion: string
}

export interface CompanyProductDetailDto extends CompanyProductListItemDto {
  descripcion?: string | null
  categoriaCodigo: string
  unidadCodigo: string
  fechaCreacionUtc: string
  fechaActualizacionUtc?: string | null
}

export interface CreateCompanyProductRequestDto {
  categoriaProductoId: string
  unidadMedidaId: string
  codigo: string
  codigoBarras?: string
  nombre: string
  descripcion?: string
  costo: number
  precioVenta: number
  stockMinimo: number
  stockMaximo?: number
  puntoReorden?: number
}

export interface UpdateCompanyProductRequestDto {
  categoriaProductoId: string
  unidadMedidaId: string
  codigoBarras?: string
  nombre: string
  descripcion?: string
  costo: number
  precioVenta: number
  stockMinimo: number
  stockMaximo?: number
  puntoReorden?: number
  rowVersion: string
}

export interface ChangeCompanyProductStatusRequestDto {
  activo: boolean
  rowVersion: string
}

// Proveedores (`api/company/suppliers`)
export interface CompanySupplierQueryDto {
  search?: string
  activo?: boolean
  tieneRnc?: boolean
  page?: number
  pageSize?: number
}

export interface CompanySupplierListItemDto {
  id: string
  codigo: string
  nombre: string
  rnc?: string | null
  correo?: string | null
  telefono?: string | null
  nombreContacto?: string | null
  activo: boolean
  rowVersion: string
}

export interface CompanySupplierDetailDto extends CompanySupplierListItemDto {
  direccion?: string | null
  telefonoContacto?: string | null
  correoContacto?: string | null
  fechaCreacionUtc: string
  fechaActualizacionUtc?: string | null
}

export interface CreateCompanySupplierRequestDto {
  codigo: string
  nombre: string
  rnc?: string
  correo?: string
  telefono?: string
  direccion?: string
  nombreContacto?: string
  telefonoContacto?: string
  correoContacto?: string
}

export interface UpdateCompanySupplierRequestDto {
  nombre: string
  rnc?: string
  correo?: string
  telefono?: string
  direccion?: string
  nombreContacto?: string
  telefonoContacto?: string
  correoContacto?: string
  rowVersion: string
}

export interface ChangeCompanySupplierStatusRequestDto {
  activo: boolean
  rowVersion: string
}

// Almacenes (`api/company/warehouses`)
export interface CompanyWarehouseQueryDto {
  search?: string
  activo?: boolean
  esPrincipal?: boolean
  page?: number
  pageSize?: number
}

export interface CompanyWarehouseListItemDto {
  id: string
  codigo: string
  nombre: string
  direccion?: string | null
  provincia?: string | null
  municipio?: string | null
  esPrincipal: boolean
  activo: boolean
  rowVersion: string
}

export interface CompanyWarehouseDetailDto extends CompanyWarehouseListItemDto {
  descripcion?: string | null
  fechaCreacionUtc: string
  fechaActualizacionUtc?: string | null
}

export interface CreateCompanyWarehouseRequestDto {
  codigo: string
  nombre: string
  descripcion?: string
  direccion?: string
  provincia?: string
  municipio?: string
}

export interface UpdateCompanyWarehouseRequestDto {
  nombre: string
  descripcion?: string
  direccion?: string
  provincia?: string
  municipio?: string
  rowVersion: string
}

export interface ChangeCompanyWarehouseStatusRequestDto {
  activo: boolean
  rowVersion: string
}

export interface SetPrimaryWarehouseRequestDto {
  rowVersion: string
}

// Configuración de Empresa (`api/company/settings`)
export interface CompanySettingsDto {
  id: string
  nombreComercial: string
  razonSocial?: string | null
  rnc?: string | null
  correo: string
  telefono?: string | null
  tipoNegocioId: string
  tipoNegocioCodigo: string
  tipoNegocioNombre: string
  pais: string
  provincia?: string | null
  municipio?: string | null
  moneda: string
  zonaHoraria: string
  fechaActualizacionUtc?: string | null
}

export interface UpdateCompanySettingsRequestDto {
  nombreComercial: string
  razonSocial?: string
  rnc?: string
  correo: string
  telefono?: string
  tipoNegocioId: string
}

export interface UpdateCompanyLocationRequestDto {
  pais: string
  provincia?: string
  municipio?: string
  zonaHoraria: string
}

export interface UpdateCompanyCurrencyRequestDto {
  moneda: string
}

/* --------------------------------------------------------------
 * 5. INVENTARIO Y OPERACIONES (`api/company/inventory`, `purchases`, `sales`, etc.)
 * ------------------------------------------------------------ */

// Existencias de Inventario (`api/company/inventory/stock`)
export interface InventoryStockQueryDto {
  search?: string
  productoId?: string
  categoriaProductoId?: string
  almacenId?: string
  soloConStock?: boolean
  bajoMinimo?: boolean
  activoProducto?: boolean
  page?: number
  pageSize?: number
}

export interface InventoryStockDto {
  id: string
  productoId: string
  productoCodigo: string
  codigoBarras?: string | null
  productoNombre: string
  productoActivo: boolean
  almacenId: string
  almacenCodigo: string
  almacenNombre: string
  almacenActivo: boolean
  cantidad: number
  cantidadReservada: number
  cantidadDisponible: number
  costoPromedio: number
  valorInventario: number
  stockMinimo: number
  puntoReorden?: number | null
  bajoMinimo: boolean
  fechaUltimoMovimientoUtc?: string | null
  rowVersion: string
}

// Movimientos de Inventario (`api/company/inventory/movements`)
export interface InventoryMovementQueryDto {
  search?: string
  productoId?: string
  almacenId?: string
  tipoMovimiento?: number
  desdeUtc?: string
  hastaUtc?: string
  page?: number
  pageSize?: number
}

export interface InventoryMovementDto {
  id: string
  productoId: string
  productoCodigo: string
  productoNombre: string
  almacenId: string
  almacenCodigo: string
  almacenNombre: string
  tipoMovimiento: number
  naturaleza: number // 1 = Entrada, 2 = Salida
  cantidad: number
  costoUnitario: number
  costoTotal: number
  existenciaAnterior: number
  existenciaResultante: number
  referenciaTipo?: string | null
  referenciaId?: string | null
  numeroReferencia?: string | null
  motivo: string
  observacion?: string | null
  fechaMovimientoUtc: string
  creadoPorUsuarioId: string
  fechaCreacionUtc: string
}

export interface CreateInventoryAdjustmentRequestDto {
  productoId: string
  almacenId: string
  tipoAjuste: number // 1 = Positivo, 2 = Negativo
  cantidad: number
  costoUnitario?: number
  motivo: string
  observacion?: string
  rowVersion?: string
}

// Compras (`api/company/purchases`)
export interface CompanyPurchaseQueryDto {
  search?: string
  estado?: number // 1 = Borrador, 2 = Confirmada, 3 = Cancelada
  proveedorId?: string
  almacenId?: string
  fechaDesdeUtc?: string
  fechaHastaUtc?: string
  page?: number
  pageSize?: number
}

export interface CompanyPurchaseListItemDto {
  id: string
  numeroCompra: string
  numeroFacturaProveedor?: string | null
  proveedorId: string
  proveedorNombre: string
  almacenId: string
  almacenNombre: string
  fechaCompraUtc: string
  fechaRecepcionUtc?: string | null
  estado: number
  total: number
  rowVersion: string
}

export interface CompanyPurchaseDetailItemDto {
  id: string
  productoId: string
  productoCodigo: string
  productoNombre: string
  cantidad: number
  costoUnitario: number
  descuento: number
  impuesto: number
  subtotal: number
  total: number
}

export interface CompanyPurchaseDetailDto extends CompanyPurchaseListItemDto {
  subtotal: number
  descuento: number
  impuesto: number
  observacion?: string | null
  detalles: CompanyPurchaseDetailItemDto[]
  fechaCreacionUtc: string
  fechaActualizacionUtc?: string | null
}

export interface CreateCompanyPurchaseItemRequestDto {
  productoId: string
  cantidad: number
  costoUnitario: number
  descuento?: number
  impuesto?: number
}

export interface CreateCompanyPurchaseRequestDto {
  proveedorId: string
  almacenId: string
  numeroCompra: string
  numeroFacturaProveedor?: string
  fechaCompraUtc: string
  observacion?: string
  detalles: CreateCompanyPurchaseItemRequestDto[]
}

export interface UpdateCompanyPurchaseRequestDto {
  proveedorId: string
  almacenId: string
  numeroFacturaProveedor?: string
  fechaCompraUtc: string
  observacion?: string
  detalles: CreateCompanyPurchaseItemRequestDto[]
  rowVersion: string
}

export interface ConfirmCompanyPurchaseRequestDto {
  rowVersion: string
}

export interface CancelCompanyPurchaseRequestDto {
  rowVersion: string
}

// Ventas (`api/company/sales`)
export interface CompanySaleQueryDto {
  search?: string
  estado?: number
  almacenId?: string
  fechaDesdeUtc?: string
  fechaHastaUtc?: string
  productoId?: string
  page?: number
  pageSize?: number
}

export interface CompanySaleListItemDto {
  id: string
  numeroVenta: string
  fechaVentaUtc: string
  fechaConfirmacionUtc?: string | null
  estado: number
  almacenId: string
  almacenNombre: string
  clienteNombre?: string | null
  total: number
  rowVersion: string
}

export interface CompanySaleDetailItemDto {
  id: string
  productoId: string
  productoCodigo: string
  productoNombre: string
  cantidad: number
  precioUnitario: number
  descuento: number
  impuesto: number
  subtotal: number
  total: number
}

export interface CompanySaleDetailDto extends CompanySaleListItemDto {
  clienteDocumento?: string | null
  clienteCorreo?: string | null
  clienteTelefono?: string | null
  subtotal: number
  descuento: number
  impuesto: number
  observacion?: string | null
  detalles: CompanySaleDetailItemDto[]
}

export interface CreateCompanySaleItemRequestDto {
  productoId: string
  cantidad: number
  precioUnitario: number
  descuento?: number
  impuesto?: number
}

export interface CreateCompanySaleRequestDto {
  almacenId: string
  numeroVenta: string
  fechaVentaUtc: string
  clienteNombre?: string
  clienteDocumento?: string
  clienteCorreo?: string
  clienteTelefono?: string
  observacion?: string
  detalles: CreateCompanySaleItemRequestDto[]
}

export interface ConfirmSaleStockVersionDto {
  productoId: string
  almacenId: string
  rowVersion: string
}

export interface ConfirmCompanySaleRequestDto {
  rowVersion: string
  existencias: ConfirmSaleStockVersionDto[]
}

export interface CancelCompanySaleRequestDto {
  rowVersion: string
}

// Transferencias de Inventario (`api/company/inventory/transfers`)
export interface CompanyInventoryTransferQueryDto {
  search?: string
  estado?: number
  almacenOrigenId?: string
  almacenDestinoId?: string
  productoId?: string
  fechaDesdeUtc?: string
  fechaHastaUtc?: string
  page?: number
  pageSize?: number
}

export interface CompanyInventoryTransferListItemDto {
  id: string
  numeroTransferencia: string
  fechaTransferenciaUtc: string
  fechaConfirmacionUtc?: string | null
  estado: number
  almacenOrigenId: string
  almacenOrigenNombre: string
  almacenDestinoId: string
  almacenDestinoNombre: string
  motivo: string
  rowVersion: string
}

export interface CompanyInventoryTransferDetailItemDto {
  id: string
  productoId: string
  productoCodigo: string
  productoNombre: string
  cantidad: number
}

export interface CompanyInventoryTransferDetailDto extends CompanyInventoryTransferListItemDto {
  observacion?: string | null
  detalles: CompanyInventoryTransferDetailItemDto[]
}

export interface CreateCompanyInventoryTransferItemRequestDto {
  productoId: string
  cantidad: number
}

export interface CreateCompanyInventoryTransferRequestDto {
  almacenOrigenId: string
  almacenDestinoId: string
  numeroTransferencia: string
  fechaTransferenciaUtc: string
  motivo: string
  observacion?: string
  detalles: CreateCompanyInventoryTransferItemRequestDto[]
}

export interface ConfirmInventoryTransferStockDto {
  productoId: string
  rowVersion: string
}

export interface ConfirmCompanyInventoryTransferRequestDto {
  rowVersion: string
  existenciasOrigen: ConfirmInventoryTransferStockDto[]
}

export interface CancelCompanyInventoryTransferRequestDto {
  rowVersion: string
}

// Devoluciones de Compra (`api/company/purchase-returns`)
export interface CompanyPurchaseReturnQueryDto {
  search?: string
  estado?: number
  fechaDesdeUtc?: string
  fechaHastaUtc?: string
  almacenId?: string
  documentoOriginalId?: string
  page?: number
  pageSize?: number
}

export interface CompanyPurchaseReturnListItemDto {
  id: string
  numeroDevolucion: string
  compraId: string
  numeroCompra: string
  fechaDevolucionUtc: string
  estado: number
  total: number
  rowVersion: string
}

export interface CompanyPurchaseReturnDetailItemDto {
  id: string
  compraDetalleId: string
  productoId: string
  productoNombre: string
  cantidad: number
  costoUnitario: number
  impuesto: number
  total: number
}

export interface CompanyPurchaseReturnDetailDto extends CompanyPurchaseReturnListItemDto {
  almacenId: string
  almacenNombre: string
  motivo: string
  observacion?: string | null
  subtotal: number
  impuesto: number
  detalles: CompanyPurchaseReturnDetailItemDto[]
}

export interface CreatePurchaseReturnItemDto {
  compraDetalleId: string
  cantidad: number
  impuesto?: number
}

export interface CreateCompanyPurchaseReturnRequestDto {
  compraId: string
  numeroDevolucion: string
  fechaDevolucionUtc: string
  motivo: string
  observacion?: string
  detalles: CreatePurchaseReturnItemDto[]
}

// Devoluciones de Venta (`api/company/sales-returns`)
export interface CompanySalesReturnQueryDto {
  search?: string
  estado?: number
  fechaDesdeUtc?: string
  fechaHastaUtc?: string
  almacenId?: string
  documentoOriginalId?: string
  page?: number
  pageSize?: number
}

export interface CompanySalesReturnListItemDto {
  id: string
  numeroDevolucion: string
  ventaId: string
  numeroVenta: string
  fechaDevolucionUtc: string
  estado: number
  total: number
  rowVersion: string
}

export interface CompanySalesReturnDetailItemDto {
  id: string
  ventaDetalleId: string
  productoId: string
  productoNombre: string
  cantidad: number
  precioUnitario: number
  costoUnitarioInventario: number
  impuesto: number
  total: number
}

export interface CompanySalesReturnDetailDto extends CompanySalesReturnListItemDto {
  almacenId: string
  almacenNombre: string
  motivo: string
  observacion?: string | null
  subtotal: number
  impuesto: number
  detalles: CompanySalesReturnDetailItemDto[]
}

export interface CreateSalesReturnItemDto {
  ventaDetalleId: string
  cantidad: number
  impuesto?: number
}

export interface CreateCompanySalesReturnRequestDto {
  ventaId: string
  numeroDevolucion: string
  fechaDevolucionUtc: string
  motivo: string
  observacion?: string
  detalles: CreateSalesReturnItemDto[]
}

/* --------------------------------------------------------------
 * 6. DASHBOARD Y REPORTES (`api/company/dashboard`)
 * ------------------------------------------------------------ */

export interface DashboardFilterDto {
  fechaDesdeUtc?: string
  fechaHastaUtc?: string
}

export interface DashboardSeriesPointDto {
  periodoUtc: string
  valor: number
  cantidad: number
}

export interface DashboardRankItemDto {
  id: string
  codigo: string
  nombre: string
  valor: number
  cantidad: number
}

export interface DashboardSummaryDto {
  ventasConfirmadas: number
  comprasConfirmadas: number
  productosActivos: number
  productosConStock: number
  productosAgotados: number
  productosBajoMinimo: number
  valorInventario: number
  recomendacionesPendientes: number
  recomendacionesCriticas: number
  ventasPendientes: number
  comprasPendientes: number
  ultimaEjecucionPrediccionId?: string | null
  ultimaEjecucionPrediccionUtc?: string | null
  fechaCalculoUtc: string
}

export interface DashboardSalesDto {
  totalVendido: number
  cantidadVentas: number
  ticketPromedio: number
  descuentos: number
  impuestos: number
  devoluciones: number
  ventaNeta: number
  serie: DashboardSeriesPointDto[]
  productosMasVendidos: DashboardRankItemDto[]
  productosMayorIngreso: DashboardRankItemDto[]
  almacenesMayorVenta: DashboardRankItemDto[]
}

export interface DashboardInventoryDto {
  valorTotal: number
  cantidadDisponible: number
  cantidadReservada: number
  productosAgotados: number
  productosBajoMinimo: number
  productosSobreMaximo: number
  productosSinMovimiento: number
  rotacionAproximada: number
  coberturaDias?: number | null
  valorPorAlmacen: DashboardRankItemDto[]
  topProductosPorValor: DashboardRankItemDto[]
}

export interface DashboardPurchasesDto {
  totalComprado: number
  cantidadCompras: number
  devolucionesCompra: number
  porEstado: Record<number, number>
  serie: DashboardSeriesPointDto[]
  proveedoresPrincipales: DashboardRankItemDto[]
  costoPromedioPorProducto: DashboardRankItemDto[]
}

export interface DashboardForecastDto {
  ultimaEjecucionId?: string | null
  fechaUltimaEjecucionUtc?: string | null
  productosProcesados: number
  demandaPronosticadaTotal: number
  nivelConfianzaPromedio: number
  recomendacionesPorRiesgo: Record<number, number>
  cantidadTotalRecomendada: number
  valorEstimadoCompra: number
  productosMayorRiesgo: DashboardRankItemDto[]
  productosSinDatosSuficientes: number
}

/* --------------------------------------------------------------
 * 7. INTELIGENCIA Y FORECAST (`api/company/forecast`)
 * ------------------------------------------------------------ */

export interface CreateForecastRunRequestDto {
  horizonteDias: number // 1..365
  fechaHistoricoDesdeUtc: string
  fechaHistoricoHastaUtc: string
}

export interface ForecastQueryDto {
  productoId?: string
  ejecucionId?: string
  page?: number
  pageSize?: number
}

export interface ForecastRunDto {
  id: string
  estado: number
  horizonteDias: number
  fechaHistoricoDesdeUtc: string
  fechaHistoricoHastaUtc: string
  totalProductos: number
  productosProcesados: number
  productosConError: number
  fechaCreacionUtc: string
  fechaInicioUtc?: string | null
  fechaFinalizacionUtc?: string | null
  mensajeError?: string | null
  rowVersion: string
}

export interface DemandForecastDto {
  id: string
  ejecucionPrediccionId: string
  productoId: string
  productoCodigo: string
  productoNombre: string
  almacenId?: string | null
  almacenNombre?: string | null
  fechaCalculoUtc: string
  horizonteDias: number
  demandaHistorica: number
  demandaPromedioDiaria: number
  demandaPronosticada: number
  tendenciaPorcentual: number
  desviacionDemanda: number
  nivelConfianza: number
  metodo: string
  diasConDatos: number
  diasSinStock?: number | null
}

export interface RecommendationQueryDto {
  estado?: number
  riesgo?: number
  productoId?: string
  page?: number
  pageSize?: number
}

export interface PurchaseRecommendationDto {
  id: string
  ejecucionPrediccionId: string
  prediccionDemandaId: string
  productoId: string
  productoCodigo: string
  productoNombre: string
  almacenId: string
  almacenNombre: string
  stockActual: number
  stockReservado: number
  stockDisponible: number
  stockMinimo: number
  puntoReorden?: number | null
  demandaPronosticada: number
  stockSeguridad: number
  cantidadRecomendada: number
  diasCoberturaActual?: number | null
  fechaSugeridaCompraUtc: string
  nivelRiesgo: number
  motivo: string
  estado: number
  fechaExpiracionUtc: string
  rowVersion: string
}

export interface ChangeRecommendationStatusRequestDto {
  estado: number
  rowVersion: string
}

export interface ConvertRecommendationToPurchaseRequestDto {
  proveedorId: string
  numeroCompra: string
  numeroFacturaProveedor?: string
  rowVersion: string
}

export interface ConvertedPurchaseDto {
  recomendacionId: string
  compraId: string
  numeroCompra: string
}

/* --------------------------------------------------------------
 * 8. IMPORTACIONES CSV (`api/company/imports`)
 * ------------------------------------------------------------ */

export interface ImportProcessQueryDto {
  tipo?: number
  estado?: number
  page?: number
  pageSize?: number
}

export interface ImportProcessListItemDto {
  id: string
  tipo: number
  estado: number
  nombreArchivo: string
  totalFilas: number
  filasProcesadas: number
  filasExitosas: number
  filasConError: number
  fechaCreacionUtc: string
  fechaFinalizacionUtc?: string | null
}

export interface ImportErrorDto {
  id: string
  numeroFila: number
  codigoError: string
  campo?: string | null
  valor?: string | null
  mensaje: string
}

export interface ImportProcessDetailDto extends ImportProcessListItemDto {
  fechaInicioUtc?: string | null
  mensajeError?: string | null
  rowVersion: string
}

/* --------------------------------------------------------------
 * 9. IA GENERATIVA (`api/company/ai`)
 * ------------------------------------------------------------ */

export interface CompanyAiChatRequestDto {
  mensaje: string
  intencion?: string
}

export interface CreateAiConversationRequestDto {
  titulo?: string
}

export interface AddAiConversationMessageRequestDto {
  mensaje: string
  intencion?: string
}

export interface AiConversationListItemDto {
  id: string
  titulo?: string | null
  activa: boolean
  fechaCreacionUtc: string
  fechaActualizacionUtc: string
}

export interface AiMessageDto {
  id: string
  rol: string
  contenido: string
  fechaCreacionUtc: string
  tokens: number
}

export interface AiConversationDetailDto extends AiConversationListItemDto {
  mensajes: AiMessageDto[]
  rowVersion: string
}

export interface AiAnalysisResponseDto {
  resumen: string
  hallazgos: string[]
  riesgos: string[]
  accionesSugeridas: string[]
  limitaciones: string[]
  datosInsuficientes: boolean
  generadoUtc: string
}

export interface BusinessSummaryResponseDto {
  resumenEjecutivo: string
  hallazgos: string[]
  riesgos: string[]
  accionesSugeridas: string[]
  limitaciones: string[]
  fechaAnalisisUtc: string
}

export interface AiUsageBreakdownDto {
  clave: string
  solicitudes: number
  tokensEntrada: number
  tokensSalida: number
  costoEstimado: number
}

export interface AiUsageDto {
  desdeUtc: string
  hastaUtc: string
  solicitudes: number
  exitosas: number
  fallidas: number
  tokensEntrada: number
  tokensSalida: number
  costoEstimado: number
  costoEsEstimado: boolean
  porTipo: AiUsageBreakdownDto[]
  porUsuario: AiUsageBreakdownDto[]
  porDia: AiUsageBreakdownDto[]
}

/* --------------------------------------------------------------
 * 10. ALERTAS Y NOTIFICACIONES (`api/company/alerts`, `notifications`)
 * ------------------------------------------------------------ */

export interface AlertQueryDto {
  estado?: number
  prioridad?: number
  tipo?: number
  page?: number
  pageSize?: number
}

export interface AlertDto {
  id: string
  tipo: number
  prioridad: number
  titulo: string
  mensaje: string
  entidadTipo?: string | null
  entidadId?: string | null
  estado: number
  fechaGeneracionUtc: string
  fechaVistaUtc?: string | null
  fechaResolucionUtc?: string | null
  fechaExpiracionUtc?: string | null
  rowVersion: string
}

export interface ChangeAlertStatusRequestDto {
  estado: number
  rowVersion: string
}

export interface AlertGenerationResultDto {
  condicionesEvaluadas: number
  creadas: number
  resueltas: number
  existentes: number
  fechaGeneracionUtc: string
}

export interface NotificationQueryDto {
  tipo?: number
  leida?: boolean
  includeArchived?: boolean
  fechaDesdeUtc?: string
  fechaHastaUtc?: string
  page?: number
  pageSize?: number
}

export interface NotificationDto {
  id: string
  alertaId?: string | null
  tipo: number
  titulo: string
  mensaje: string
  entidadTipo?: string | null
  entidadId?: string | null
  leida: boolean
  fechaLecturaUtc?: string | null
  archivada: boolean
  fechaArchivadoUtc?: string | null
  fechaExpiracionUtc?: string | null
  fechaCreacionUtc: string
  rowVersion: string
}

export interface NotificationStateRequestDto {
  rowVersion: string
}

export interface UnreadNotificationCountDto {
  count: number
}

/* --------------------------------------------------------------
 * 11. ROLES Y USUARIOS DE EMPRESA (`api/company/roles`, `users`)
 * ------------------------------------------------------------ */

export interface CompanyPermissionDto {
  id: string
  codigo: string
  nombre: string
  modulo: string
  descripcion?: string | null
  activo: boolean
}

export interface CompanyRoleListItemDto {
  id: string
  codigo: string
  nombre: string
  descripcion?: string | null
  esSistema: boolean
  activo: boolean
  cantidadUsuarios: number
  cantidadPermisos: number
  fechaCreacionUtc: string
}

export interface CompanyRoleDetailDto extends CompanyRoleListItemDto {
  permisos: CompanyPermissionDto[]
  fechaActualizacionUtc?: string | null
}

export interface CompanyRoleQueryDto {
  search?: string
  activo?: boolean
  esSistema?: boolean
  page?: number
  pageSize?: number
}

export interface CreateCompanyRoleRequestDto {
  codigo: string
  nombre: string
  descripcion?: string
  permisoIds: string[]
}

export interface UpdateCompanyRoleRequestDto {
  nombre: string
  descripcion?: string
}

export interface ChangeCompanyRoleStatusRequestDto {
  activo: boolean
}

export interface AssignCompanyRolePermissionsRequestDto {
  permisoIds: string[]
}

export interface CompanyUserQueryDto {
  search?: string
  estado?: number
  rolId?: string
  esPropietario?: boolean
  page?: number
  pageSize?: number
}

export interface CompanyUserRoleDto {
  id: string
  codigo: string
  nombre: string
  descripcion?: string | null
  esSistema: boolean
}

export interface CompanyUserListItemDto {
  membresiaId: string
  usuarioId: string
  nombreUsuario: string
  nombre: string
  apellido: string
  correo: string
  estado: number
  esPropietario: boolean
  roles: CompanyUserRoleDto[]
  fechaIngresoUtc: string
}

export interface CompanyUserDetailDto extends CompanyUserListItemDto {
  estadoUsuario: number
  estadoMembresia: number
  debeCambiarPassword: boolean
  correoVerificado: boolean
  fechaCreacionUtc: string
  fechaActualizacionUtc?: string | null
}

export interface CreateCompanyUserRequestDto {
  correo: string
  nombreUsuario?: string
  nombre?: string
  apellido?: string
  passwordTemporal?: string
  activarInmediatamente?: boolean
  rolIds: string[]
}

export interface ChangeCompanyUserStatusRequestDto {
  estado: number
}

export interface AssignCompanyUserRolesRequestDto {
  rolIds: string[]
}

/* --------------------------------------------------------------
 * COMPATIBILIDAD CON TIPOS LOCALES MOCK (SI SON USADOS)
 * ------------------------------------------------------------ */

export type CategoriaProducto =
  | 'Alimentos'
  | 'Bebidas'
  | 'Limpieza'
  | 'Cuidado Personal'
  | 'Farmacia'

export interface Producto {
  id: number | string
  nombre: string
  categoria: string
  unidad: string
  stock: number
  stockMinimo: number
  precio: number
  ventaMensualPromedio?: number
}

export interface Venta {
  id: number | string
  productoId: number | string
  productoNombre: string
  cantidad: number
  precioUnitario: number
  total: number
  fecha: Date | string
}

export type NivelAlerta = 'success' | 'info' | 'warn' | 'error'

export interface Alerta {
  id: number | string
  tipo: NivelAlerta
  titulo: string
  mensaje: string
  fecha: Date | string
}

export interface ResultadoPrediccion {
  productoId: number | string
  demandaPredicha: number
  cantidadRecomendada: number
  recomendacion: string
  confianza: number
}

export interface EstrategiaPrediccion {
  readonly id: string
  readonly nombre: string
  readonly descripcion: string
  predecir(producto: Producto): ResultadoPrediccion
}
