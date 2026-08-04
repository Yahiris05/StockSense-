import apiClient from './api'
import type {
  AssignCompanyUserRolesRequestDto,
  ChangeCompanyUserStatusRequestDto,
  CompanyUserDetailDto,
  CompanyUserListItemDto,
  CompanyUserQueryDto,
  CompanyUserRoleDto,
  CreateCompanyUserRequestDto,
  PagedResult,
} from '@/types'

export const companyUserService = {
  /** Obtiene el listado de usuarios y colaboradores de la empresa paginados */
  async getPaged(params?: CompanyUserQueryDto): Promise<PagedResult<CompanyUserListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanyUserListItemDto>>('/company/users', { params })
    return res.data
  },

  /** Obtiene la lista de roles asignables en la empresa */
  async getRoles(): Promise<CompanyUserRoleDto[]> {
    const res = await apiClient.get<CompanyUserRoleDto[]>('/company/users/roles')
    return res.data
  },

  /** Obtiene la información detallada de una membresía/usuario de empresa por ID */
  async getById(membresiaId: string): Promise<CompanyUserDetailDto> {
    const res = await apiClient.get<CompanyUserDetailDto>(`/company/users/${membresiaId}`)
    return res.data
  },

  /** Invita / Registra un nuevo usuario en la empresa */
  async create(data: CreateCompanyUserRequestDto): Promise<CompanyUserDetailDto> {
    const res = await apiClient.post<CompanyUserDetailDto>('/company/users', data)
    return res.data
  },

  /** Cambia el estado (Activo / Inactivo) de la membresía de un usuario */
  async changeStatus(membresiaId: string, data: ChangeCompanyUserStatusRequestDto): Promise<void> {
    await apiClient.patch(`/company/users/${membresiaId}/status`, data)
  },

  /** Asigna/Reemplaza los roles de empresa de un usuario */
  async assignRoles(membresiaId: string, data: AssignCompanyUserRolesRequestDto): Promise<void> {
    await apiClient.put(`/company/users/${membresiaId}/roles`, data)
  },

  /** Exige el cambio de contraseña al usuario en su próximo inicio de sesión */
  async forcePasswordChange(membresiaId: string): Promise<void> {
    await apiClient.post(`/company/users/${membresiaId}/force-password-change`)
  },

  /** Revoca todas las sesiones activas de un usuario en la empresa */
  async revokeSessions(membresiaId: string): Promise<void> {
    await apiClient.post(`/company/users/${membresiaId}/revoke-sessions`)
  },
}
