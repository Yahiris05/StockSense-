import apiClient from './api'
import type {
  ChangeCompanyWarehouseStatusRequestDto,
  CompanyWarehouseDetailDto,
  CompanyWarehouseListItemDto,
  CompanyWarehouseQueryDto,
  CreateCompanyWarehouseRequestDto,
  PagedResult,
  SetPrimaryWarehouseRequestDto,
  UpdateCompanyWarehouseRequestDto,
} from '@/types'

export const warehouseService = {
  /** Obtiene la lista paginada de almacenes de la empresa */
  async getPaged(params?: CompanyWarehouseQueryDto): Promise<PagedResult<CompanyWarehouseListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanyWarehouseListItemDto>>('/company/warehouses', { params })
    return res.data
  },

  /** Obtiene la información detallada de un almacén por ID */
  async getById(almacenId: string): Promise<CompanyWarehouseDetailDto> {
    const res = await apiClient.get<CompanyWarehouseDetailDto>(`/company/warehouses/${almacenId}`)
    return res.data
  },

  /** Registra un nuevo almacén */
  async create(data: CreateCompanyWarehouseRequestDto): Promise<CompanyWarehouseDetailDto> {
    const res = await apiClient.post<CompanyWarehouseDetailDto>('/company/warehouses', data)
    return res.data
  },

  /** Actualiza un almacén existente */
  async update(almacenId: string, data: UpdateCompanyWarehouseRequestDto): Promise<CompanyWarehouseDetailDto> {
    const res = await apiClient.put<CompanyWarehouseDetailDto>(`/company/warehouses/${almacenId}`, data)
    return res.data
  },

  /** Cambia el estado (Activo / Inactivo) de un almacén */
  async changeStatus(almacenId: string, data: ChangeCompanyWarehouseStatusRequestDto): Promise<void> {
    await apiClient.patch(`/company/warehouses/${almacenId}/status`, data)
  },

  /** Establece un almacén como principal de la empresa */
  async setPrimary(almacenId: string, data: SetPrimaryWarehouseRequestDto): Promise<void> {
    await apiClient.post(`/company/warehouses/${almacenId}/set-primary`, data)
  },
}
