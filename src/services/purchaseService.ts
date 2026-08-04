import apiClient from './api'
import type {
  CancelCompanyPurchaseRequestDto,
  CompanyPurchaseDetailDto,
  CompanyPurchaseListItemDto,
  CompanyPurchaseQueryDto,
  ConfirmCompanyPurchaseRequestDto,
  CreateCompanyPurchaseRequestDto,
  PagedResult,
  UpdateCompanyPurchaseRequestDto,
} from '@/types'

export const purchaseService = {
  /** Obtiene las ordenes de compra paginadas */
  async getPaged(params?: CompanyPurchaseQueryDto): Promise<PagedResult<CompanyPurchaseListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanyPurchaseListItemDto>>('/company/purchases', { params })
    return res.data
  },

  /** Obtiene el detalle completo de una compra con sus líneas de detalle */
  async getById(compraId: string): Promise<CompanyPurchaseDetailDto> {
    const res = await apiClient.get<CompanyPurchaseDetailDto>(`/company/purchases/${compraId}`)
    return res.data
  },

  /** Crea una nueva compra en estado Borrador */
  async create(data: CreateCompanyPurchaseRequestDto): Promise<CompanyPurchaseDetailDto> {
    const res = await apiClient.post<CompanyPurchaseDetailDto>('/company/purchases', data)
    return res.data
  },

  /** Actualiza una compra borrador existente */
  async update(compraId: string, data: UpdateCompanyPurchaseRequestDto): Promise<CompanyPurchaseDetailDto> {
    const res = await apiClient.put<CompanyPurchaseDetailDto>(`/company/purchases/${compraId}`, data)
    return res.data
  },

  /** Confirma una compra e incrementa el stock de inventario */
  async confirm(compraId: string, data: ConfirmCompanyPurchaseRequestDto): Promise<void> {
    await apiClient.post(`/company/purchases/${compraId}/confirm`, data)
  },

  /** Cancela una compra borrador o confirmada */
  async cancel(compraId: string, data: CancelCompanyPurchaseRequestDto): Promise<void> {
    await apiClient.post(`/company/purchases/${compraId}/cancel`, data)
  },
}
