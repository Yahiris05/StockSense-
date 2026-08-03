import apiClient from './api'
import type {
  ChangePasswordRequestDto,
  ConfirmEmailRequestDto,
  CurrentUserDto,
  ForgotPasswordRequestDto,
  LoginRequestDto,
  LoginResponseDto,
  RefreshTokenRequestDto,
  RefreshTokenResponseDto,
  ResetPasswordRequestDto,
  SeleccionarContextoRequestDto,
  SesionDto,
  UserSessionDto,
} from '@/types'

export const authService = {
  /** Inicia sesión mediante identificador (usuario o correo) y contraseña */
  async login(data: LoginRequestDto): Promise<LoginResponseDto> {
    const res = await apiClient.post<LoginResponseDto>('/auth/login', data)
    return res.data
  },

  /** Selecciona contexto de plataforma o empresa tras un login multitenant */
  async seleccionarContexto(data: SeleccionarContextoRequestDto): Promise<SesionDto> {
    const res = await apiClient.post<{ sesion: SesionDto }>(
      '/auth/seleccionar-contexto',
      data,
    )
    return res.data.sesion || (res.data as any)
  },

  /** Renueva los tokens de acceso usando el token de refresco */
  async refreshToken(data: RefreshTokenRequestDto): Promise<RefreshTokenResponseDto> {
    const res = await apiClient.post<RefreshTokenResponseDto>('/auth/refresh-token', data)
    return res.data
  },

  /** Cierra la sesión activa revocando el refresh token actual */
  async logout(refreshToken: string): Promise<void> {
    await apiClient.post('/auth/logout', { refreshToken })
  },

  /** Obtiene la información del usuario autenticado actual y su contexto */
  async getMe(): Promise<CurrentUserDto> {
    const res = await apiClient.get<CurrentUserDto>('/auth/me')
    return res.data
  },

  /** Solicita el correo de recuperación de contraseña */
  async forgotPassword(data: ForgotPasswordRequestDto): Promise<{ message: string }> {
    const res = await apiClient.post<{ message: string }>('/auth/forgot-password', data)
    return res.data
  },

  /** Restablece la contraseña mediante un token de recuperación */
  async resetPassword(data: ResetPasswordRequestDto): Promise<void> {
    await apiClient.post('/auth/reset-password', data)
  },

  /** Cambia la contraseña del usuario actualmente autenticado */
  async changePassword(data: ChangePasswordRequestDto): Promise<void> {
    await apiClient.post('/auth/change-password', data)
  },

  /** Obtiene la lista de sesiones activas del usuario */
  async getSessions(): Promise<UserSessionDto[]> {
    const res = await apiClient.get<UserSessionDto[]>('/auth/sessions')
    return res.data
  },

  /** Revoca una sesión específica por su ID */
  async revokeSession(sessionId: string): Promise<void> {
    await apiClient.delete(`/auth/sessions/${sessionId}`)
  },

  /** Cierra todas las sesiones activas del usuario */
  async logoutAll(): Promise<void> {
    await apiClient.post('/auth/logout-all')
  },

  /** Envía un enlace/token de verificación al correo del usuario */
  async sendEmailVerification(): Promise<{ message: string }> {
    const res = await apiClient.post<{ message: string }>('/auth/email-verification/send')
    return res.data
  },

  /** Confirma la verificación de correo mediante token */
  async confirmEmailVerification(data: ConfirmEmailRequestDto): Promise<void> {
    await apiClient.post('/auth/email-verification/confirm', data)
  },
}
