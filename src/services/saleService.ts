import apiClient from './api'
import type {
  CancelCompanySaleRequestDto,
  CompanySaleDetailDto,
  CompanySaleListItemDto,
  CompanySaleQueryDto,
  ConfirmCompanySaleRequestDto,
  CreateCompanySaleRequestDto,
  PagedResult,
} from '@/types'

export const saleService = {
  /** Obtiene el listado de ventas paginadas de la empresa */
  async getPaged(params?: CompanySaleQueryDto): Promise<PagedResult<CompanySaleListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanySaleListItemDto>>('/company/sales', { params })
    return res.data
  },

  /** Obtiene el detalle completo de una venta */
  async getById(ventaId: string): Promise<CompanySaleDetailDto> {
    const res = await apiClient.get<CompanySaleDetailDto>(`/company/sales/${ventaId}`)
    return res.data
  },

  /** Registra una nueva venta */
  async create(data: CreateCompanySaleRequestDto): Promise<CompanySaleDetailDto> {
    const res = await apiClient.post<CompanySaleDetailDto>('/company/sales', data)
    return res.data
  },

  /** Confirma una venta y descuenta el stock de inventario */
  async confirm(ventaId: string, data: ConfirmCompanySaleRequestDto): Promise<void> {
    await apiClient.post(`/company/sales/${ventaId}/confirm`, data)
  },

  /** Cancela una venta */
  async cancel(ventaId: string, data: CancelCompanySaleRequestDto): Promise<void> {
    await apiClient.post(`/company/sales/${ventaId}/cancel`, data)
  },
}
