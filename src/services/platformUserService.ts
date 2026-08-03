import apiClient from './api'
import type {
  AssignPlatformRolesRequestDto,
  ChangePlatformUserStatusRequestDto,
  CreatePlatformUserRequestDto,
  PagedResult,
  PlatformUserDetailDto,
  PlatformUserListItemDto,
  PlatformUserQueryDto,
  PlatformUserRoleDto,
  UpdatePlatformUserRequestDto,
} from '@/types'

export const platformUserService = {
  /** Obtiene los usuarios con acceso de plataforma paginados */
  async getPaged(params?: PlatformUserQueryDto): Promise<PagedResult<PlatformUserListItemDto>> {
    const res = await apiClient.get<PagedResult<PlatformUserListItemDto>>('/platform/users', {
      params,
    })
    return res.data
  },

  /** Obtiene la lista de roles de plataforma disponibles */
  async getRoles(): Promise<PlatformUserRoleDto[]> {
    const res = await apiClient.get<PlatformUserRoleDto[]>('/platform/users/roles')
    return res.data
  },

  /** Obtiene la información detallada de un usuario de plataforma */
  async getById(usuarioId: string): Promise<PlatformUserDetailDto> {
    const res = await apiClient.get<PlatformUserDetailDto>(`/platform/users/${usuarioId}`)
    return res.data
  },

  /** Registra un nuevo usuario de plataforma */
  async create(data: CreatePlatformUserRequestDto): Promise<PlatformUserDetailDto> {
    const res = await apiClient.post<PlatformUserDetailDto>('/platform/users', data)
    return res.data
  },

  /** Actualiza los datos de un usuario */
  async update(
    usuarioId: string,
    data: UpdatePlatformUserRequestDto,
  ): Promise<PlatformUserDetailDto> {
    const res = await apiClient.put<PlatformUserDetailDto>(`/platform/users/${usuarioId}`, data)
    return res.data
  },

  /** Cambia el estado (Activo / Inactivo) de un usuario */
  async changeStatus(usuarioId: string, data: ChangePlatformUserStatusRequestDto): Promise<void> {
    await apiClient.patch(`/platform/users/${usuarioId}/status`, data)
  },

  /** Asigna/Reemplaza los roles de plataforma de un usuario */
  async assignRoles(usuarioId: string, data: AssignPlatformRolesRequestDto): Promise<void> {
    await apiClient.put(`/platform/users/${usuarioId}/roles`, data)
  },

  /** Exige el cambio de contraseña al usuario en su próximo inicio de sesión */
  async forcePasswordChange(usuarioId: string): Promise<void> {
    await apiClient.post(`/platform/users/${usuarioId}/force-password-change`)
  },

  /** Revoca todas las sesiones activas de un usuario */
  async revokeSessions(usuarioId: string): Promise<void> {
    await apiClient.post(`/platform/users/${usuarioId}/revoke-sessions`)
  },
}
