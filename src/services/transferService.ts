import apiClient from './api'
import type {
  CancelCompanyInventoryTransferRequestDto,
  CompanyInventoryTransferDetailDto,
  CompanyInventoryTransferListItemDto,
  CompanyInventoryTransferQueryDto,
  ConfirmCompanyInventoryTransferRequestDto,
  CreateCompanyInventoryTransferRequestDto,
  PagedResult,
} from '@/types'

export const transferService = {
  /** Obtiene las transferencias de inventario paginadas */
  async getPaged(params?: CompanyInventoryTransferQueryDto): Promise<PagedResult<CompanyInventoryTransferListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanyInventoryTransferListItemDto>>('/company/inventory/transfers', { params })
    return res.data
  },

  /** Obtiene el detalle de una transferencia entre almacenes */
  async getById(transferenciaId: string): Promise<CompanyInventoryTransferDetailDto> {
    const res = await apiClient.get<CompanyInventoryTransferDetailDto>(`/company/inventory/transfers/${transferenciaId}`)
    return res.data
  },

  /** Registra una solicitud de transferencia entre almacenes */
  async create(data: CreateCompanyInventoryTransferRequestDto): Promise<CompanyInventoryTransferDetailDto> {
    const res = await apiClient.post<CompanyInventoryTransferDetailDto>('/company/inventory/transfers', data)
    return res.data
  },

  /** Confirma una transferencia y traslada existencias físicas de almacén origen a destino */
  async confirm(transferenciaId: string, data: ConfirmCompanyInventoryTransferRequestDto): Promise<void> {
    await apiClient.post(`/company/inventory/transfers/${transferenciaId}/confirm`, data)
  },

  /** Cancela una transferencia */
  async cancel(transferenciaId: string, data: CancelCompanyInventoryTransferRequestDto): Promise<void> {
    await apiClient.post(`/company/inventory/transfers/${transferenciaId}/cancel`, data)
  },
}
