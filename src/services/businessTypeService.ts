import apiClient from './api'
import type {
  BusinessTypeDetailDto,
  BusinessTypeListItemDto,
  BusinessTypeQueryDto,
  ChangeBusinessTypeStatusRequestDto,
  CreateBusinessTypeRequestDto,
  PagedResult,
  UpdateBusinessTypeRequestDto,
} from '@/types'

export const businessTypeService = {
  /** Obtiene la lista paginada de tipos de negocio */
  async getPaged(params?: BusinessTypeQueryDto): Promise<PagedResult<BusinessTypeListItemDto>> {
    const res = await apiClient.get<PagedResult<BusinessTypeListItemDto>>('/platform/business-types', { params })
    return res.data
  },

  /** Obtiene el detalle de un tipo de negocio por ID */
  async getById(tipoNegocioId: string): Promise<BusinessTypeDetailDto> {
    const res = await apiClient.get<BusinessTypeDetailDto>(`/platform/business-types/${tipoNegocioId}`)
    return res.data
  },

  /** Crea un nuevo tipo de negocio */
  async create(data: CreateBusinessTypeRequestDto): Promise<BusinessTypeDetailDto> {
    const res = await apiClient.post<BusinessTypeDetailDto>('/platform/business-types', data)
    return res.data
  },

  /** Actualiza un tipo de negocio existente */
  async update(tipoNegocioId: string, data: UpdateBusinessTypeRequestDto): Promise<BusinessTypeDetailDto> {
    const res = await apiClient.put<BusinessTypeDetailDto>(`/platform/business-types/${tipoNegocioId}`, data)
    return res.data
  },

  /** Cambia el estado (Activo / Inactivo) de un tipo de negocio */
  async changeStatus(tipoNegocioId: string, data: ChangeBusinessTypeStatusRequestDto): Promise<void> {
    await apiClient.patch(`/platform/business-types/${tipoNegocioId}/status`, data)
  },
}
