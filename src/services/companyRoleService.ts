import apiClient from './api'
import type {
  AssignCompanyRolePermissionsRequestDto,
  ChangeCompanyRoleStatusRequestDto,
  CompanyPermissionDto,
  CompanyRoleDetailDto,
  CompanyRoleListItemDto,
  CompanyRoleQueryDto,
  CreateCompanyRoleRequestDto,
  PagedResult,
  UpdateCompanyRoleRequestDto,
} from '@/types'

export const companyRoleService = {
  /** Obtiene la lista paginada de roles de la empresa */
  async getPaged(params?: CompanyRoleQueryDto): Promise<PagedResult<CompanyRoleListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanyRoleListItemDto>>('/company/roles', { params })
    return res.data
  },

  /** Obtiene los permisos disponibles para roles de empresa */
  async getPermissions(): Promise<CompanyPermissionDto[]> {
    const res = await apiClient.get<CompanyPermissionDto[]>('/company/roles/permissions')
    return res.data
  },

  /** Obtiene el detalle de un rol de empresa por ID */
  async getById(rolId: string): Promise<CompanyRoleDetailDto> {
    const res = await apiClient.get<CompanyRoleDetailDto>(`/company/roles/${rolId}`)
    return res.data
  },

  /** Crea un nuevo rol en la empresa */
  async create(data: CreateCompanyRoleRequestDto): Promise<CompanyRoleDetailDto> {
    const res = await apiClient.post<CompanyRoleDetailDto>('/company/roles', data)
    return res.data
  },

  /** Actualiza un rol de empresa existente */
  async update(rolId: string, data: UpdateCompanyRoleRequestDto): Promise<CompanyRoleDetailDto> {
    const res = await apiClient.put<CompanyRoleDetailDto>(`/company/roles/${rolId}`, data)
    return res.data
  },

  /** Cambia el estado de un rol de empresa */
  async changeStatus(rolId: string, data: ChangeCompanyRoleStatusRequestDto): Promise<void> {
    await apiClient.patch(`/company/roles/${rolId}/status`, data)
  },

  /** Asigna permisos a un rol de empresa */
  async assignPermissions(rolId: string, data: AssignCompanyRolePermissionsRequestDto): Promise<void> {
    await apiClient.put(`/company/roles/${rolId}/permissions`, data)
  },
}
