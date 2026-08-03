/**
 * StockSense - Modelos de dominio (TypeScript estricto)
 * --------------------------------------------------------------
 * Define las interfaces centrales del sistema (Dominio local y DTOs
 * de la API REST de Autenticación y Administración).
 */

/** Categorias usadas por los negocios PYME del caso StockSense. */
export type CategoriaProducto =
  | 'Alimentos'
  | 'Bebidas'
  | 'Limpieza'
  | 'Cuidado Personal'
  | 'Farmacia'

/** Producto del inventario. */
export interface Producto {
  id: number
  nombre: string
  categoria: CategoriaProducto
  unidad: string
  stock: number
  stockMinimo: number
  precio: number
  ventaMensualPromedio: number
}

/** Venta registrada en el historial del dia. */
export interface Venta {
  id: number
  productoId: number
  productoNombre: string
  cantidad: number
  precioUnitario: number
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

export interface ResultadoPrediccion {
  productoId: number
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

/* --------------------------------------------------------------
 * DTOs de Autenticacion y Seguridad (StockSense API)
 * ------------------------------------------------------------ */

export interface LoginRequestDto {
  identificador: string
  password: string
}

export interface EmpresaDisponibleDto {
  id: string
  nombreComercial: string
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
  contexto: string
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
  contexto: string // 'plataforma' | 'empresa'
  empresaId?: string | null
}

export interface RefreshTokenRequestDto {
  refreshToken: string
}

export interface RefreshTokenResponseDto {
  accessToken: string
  accessTokenExpiraUtc: string
  refreshToken: string
  refreshTokenExpiraUtc: string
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
  id: string
  dispositivo?: string | null
  ipAddress?: string | null
  userAgent?: string | null
  creadoEn: string
  ultimoUsoEn: string
  esActual: boolean
}

/* --------------------------------------------------------------
 * DTOs de Empresas (PlatformCompanies API)
 * ------------------------------------------------------------ */

export interface CompanyQueryDto {
  search?: string
  businessTypeId?: number
  estado?: number
  page?: number
  pageSize?: number
}

export interface BusinessTypeDto {
  id: number
  codigo: string
  nombre: string
  descripcion?: string
}

export interface CompanyListItemDto {
  id: string
  nombreLegal?: string
  nombreComercial: string
  rnc?: string
  tipoNegocio?: string
  tipoNegocioNombre?: string
  estado: number | string // 1 = Pendiente, 2 = Activa, 3 = Suspendida, 4 = Inactiva
  estaActiva?: boolean
  creadoEn?: string
}

export interface CompanyDetailDto {
  id: string
  nombreLegal: string
  nombreComercial: string
  rnc: string
  tipoNegocioId: number
  tipoNegocioNombre: string
  estado: number | string
  estaActiva?: boolean
  telefono?: string
  correoContacto?: string
  direccion?: string
  creadoEn: string
}

export interface CreateCompanyRequestDto {
  nombreLegal: string
  nombreComercial: string
  rnc: string
  tipoNegocioId: number
  telefono?: string
  correoContacto?: string
  direccion?: string
}

export interface UpdateCompanyRequestDto {
  nombreLegal: string
  nombreComercial: string
  rnc: string
  tipoNegocioId: number
  telefono?: string
  correoContacto?: string
  direccion?: string
}

export interface ChangeCompanyStatusRequestDto {
  estado: number // 2 = Activa, 3 = Suspendida, 4 = Inactiva
}

/* --------------------------------------------------------------
 * DTOs de Usuarios de Plataforma (PlatformUsers API)
 * ------------------------------------------------------------ */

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
  descripcion?: string
  esSistema: boolean
}

export interface PlatformUserListItemDto {
  id: string
  nombreUsuario: string
  nombre: string
  apellido: string
  nombreCompleto: string
  correo: string
  estado: number | string // 1 = Pendiente, 2 = Activo, 3 = Bloqueado, 4 = Inactivo
  correoConfirmado: boolean
  debeCambiarPassword: boolean
  mfaHabilitado: boolean
  intentosFallidos: number
  bloqueadoHastaUtc?: string | null
  ultimoAccesoUtc?: string | null
  roles: string[]
  fechaCreacionUtc?: string
  creadoEn?: string
}

export interface PlatformUserDetailDto {
  id: string
  nombreUsuario: string
  nombreCompleto: string
  correo: string
  estado: number | string
  correoConfirmado: boolean
  debeCambiarPassword: boolean
  roles: PlatformUserRoleDto[]
  creadoEn: string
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
  estaActivo: boolean
  motivo?: string
}

export interface AssignPlatformRolesRequestDto {
  rolIds: string[]
}

export interface PagedResult<T> {
  items: T[]
  pageNumber: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}
