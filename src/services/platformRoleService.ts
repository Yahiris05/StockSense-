import apiClient from './api'
import type {
  AssignPlatformRolePermissionsRequestDto,
  ChangePlatformRoleStatusRequestDto,
  CreatePlatformRoleRequestDto,
  PagedResult,
  PlatformPermissionDto,
  PlatformRoleDetailDto,
  PlatformRoleListItemDto,
  PlatformRoleQueryDto,
  UpdatePlatformRoleRequestDto,
} from '@/types'

export const platformRoleService = {
  /** Obtiene la lista paginada de roles de plataforma */
  async getPaged(params?: PlatformRoleQueryDto): Promise<PagedResult<PlatformRoleListItemDto>> {
    const res = await apiClient.get<PagedResult<PlatformRoleListItemDto>>('/platform/roles', { params })
    return res.data
  },

  /** Obtiene el catálogo de permisos de plataforma disponibles */
  async getPermissions(): Promise<PlatformPermissionDto[]> {
    const res = await apiClient.get<PlatformPermissionDto[]>('/platform/roles/permissions')
    return res.data
  },

  /** Obtiene el detalle de un rol de plataforma por ID */
  async getById(rolId: string): Promise<PlatformRoleDetailDto> {
    const res = await apiClient.get<PlatformRoleDetailDto>(`/platform/roles/${rolId}`)
    return res.data
  },

  /** Crea un nuevo rol de plataforma */
  async create(data: CreatePlatformRoleRequestDto): Promise<PlatformRoleDetailDto> {
    const res = await apiClient.post<PlatformRoleDetailDto>('/platform/roles', data)
    return res.data
  },

  /** Actualiza un rol de plataforma existente */
  async update(rolId: string, data: UpdatePlatformRoleRequestDto): Promise<PlatformRoleDetailDto> {
    const res = await apiClient.put<PlatformRoleDetailDto>(`/platform/roles/${rolId}`, data)
    return res.data
  },

  /** Cambia el estado (Activo / Inactivo) de un rol de plataforma */
  async changeStatus(rolId: string, data: ChangePlatformRoleStatusRequestDto): Promise<void> {
    await apiClient.patch(`/platform/roles/${rolId}/status`, data)
  },

  /** Asigna permisos a un rol de plataforma */
  async assignPermissions(rolId: string, data: AssignPlatformRolePermissionsRequestDto): Promise<void> {
    await apiClient.put(`/platform/roles/${rolId}/permissions`, data)
  },
}
