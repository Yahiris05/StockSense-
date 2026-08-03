import apiClient from './api'
import type {
  BusinessTypeDto,
  ChangeCompanyStatusRequestDto,
  CompanyDetailDto,
  CompanyListItemDto,
  CompanyQueryDto,
  CreateCompanyRequestDto,
  PagedResult,
  UpdateCompanyRequestDto,
} from '@/types'

export const companyService = {
  /** Obtiene el listado paginado de empresas de la plataforma */
  async getPaged(params?: CompanyQueryDto): Promise<PagedResult<CompanyListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanyListItemDto>>('/platform/companies', {
      params,
    })
    return res.data
  },

  /** Obtiene el detalle de una empresa por ID */
  async getById(companyId: string): Promise<CompanyDetailDto> {
    const res = await apiClient.get<CompanyDetailDto>(`/platform/companies/${companyId}`)
    return res.data
  },

  /** Obtiene el catálogo de tipos de negocio disponibles */
  async getBusinessTypes(): Promise<BusinessTypeDto[]> {
    const res = await apiClient.get<BusinessTypeDto[]>('/platform/companies/business-types')
    return res.data
  },

  /** Registra una nueva empresa en la plataforma */
  async create(data: CreateCompanyRequestDto): Promise<CompanyDetailDto> {
    const res = await apiClient.post<CompanyDetailDto>('/platform/companies', data)
    return res.data
  },

  /** Actualiza los datos generales de una empresa */
  async update(companyId: string, data: UpdateCompanyRequestDto): Promise<CompanyDetailDto> {
    const res = await apiClient.put<CompanyDetailDto>(`/platform/companies/${companyId}`, data)
    return res.data
  },

  /** Cambia el estado (Activa / Suspendida) de una empresa */
  async changeStatus(companyId: string, data: ChangeCompanyStatusRequestDto): Promise<void> {
    await apiClient.patch(`/platform/companies/${companyId}/status`, data)
  },
}
