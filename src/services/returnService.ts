import apiClient from './api'
import type {
  CompanyPurchaseReturnDetailDto,
  CompanyPurchaseReturnListItemDto,
  CompanyPurchaseReturnQueryDto,
  CompanySalesReturnDetailDto,
  CompanySalesReturnListItemDto,
  CompanySalesReturnQueryDto,
  CreateCompanyPurchaseReturnRequestDto,
  CreateCompanySalesReturnRequestDto,
  PagedResult,
} from '@/types'

export const returnService = {
  // DEVOLUCIONES DE COMPRA
  async getPurchaseReturnsPaged(params?: CompanyPurchaseReturnQueryDto): Promise<PagedResult<CompanyPurchaseReturnListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanyPurchaseReturnListItemDto>>('/company/purchase-returns', { params })
    return res.data
  },

  async getPurchaseReturnById(devolucionId: string): Promise<CompanyPurchaseReturnDetailDto> {
    const res = await apiClient.get<CompanyPurchaseReturnDetailDto>(`/company/purchase-returns/${devolucionId}`)
    return res.data
  },

  async createPurchaseReturn(data: CreateCompanyPurchaseReturnRequestDto): Promise<CompanyPurchaseReturnDetailDto> {
    const res = await apiClient.post<CompanyPurchaseReturnDetailDto>('/company/purchase-returns', data)
    return res.data
  },

  async confirmPurchaseReturn(devolucionId: string, rowVersion: string): Promise<void> {
    await apiClient.post(`/company/purchase-returns/${devolucionId}/confirm`, { rowVersion })
  },

  async cancelPurchaseReturn(devolucionId: string, rowVersion: string): Promise<void> {
    await apiClient.post(`/company/purchase-returns/${devolucionId}/cancel`, { rowVersion })
  },

  // DEVOLUCIONES DE VENTA
  async getSalesReturnsPaged(params?: CompanySalesReturnQueryDto): Promise<PagedResult<CompanySalesReturnListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanySalesReturnListItemDto>>('/company/sales-returns', { params })
    return res.data
  },

  async getSalesReturnById(devolucionId: string): Promise<CompanySalesReturnDetailDto> {
    const res = await apiClient.get<CompanySalesReturnDetailDto>(`/company/sales-returns/${devolucionId}`)
    return res.data
  },

  async createSalesReturn(data: CreateCompanySalesReturnRequestDto): Promise<CompanySalesReturnDetailDto> {
    const res = await apiClient.post<CompanySalesReturnDetailDto>('/company/sales-returns', data)
    return res.data
  },

  async confirmSalesReturn(devolucionId: string, rowVersion: string): Promise<void> {
    await apiClient.post(`/company/sales-returns/${devolucionId}/confirm`, { rowVersion })
  },

  async cancelSalesReturn(devolucionId: string, rowVersion: string): Promise<void> {
    await apiClient.post(`/company/sales-returns/${devolucionId}/cancel`, { rowVersion })
  },
}
