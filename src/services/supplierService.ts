import apiClient from './api'
import type {
  ChangeCompanySupplierStatusRequestDto,
  CompanySupplierDetailDto,
  CompanySupplierListItemDto,
  CompanySupplierQueryDto,
  CreateCompanySupplierRequestDto,
  PagedResult,
  UpdateCompanySupplierRequestDto,
} from '@/types'

export const supplierService = {
  /** Obtiene los proveedores paginados de la empresa */
  async getPaged(params?: CompanySupplierQueryDto): Promise<PagedResult<CompanySupplierListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanySupplierListItemDto>>('/company/suppliers', { params })
    return res.data
  },

  /** Obtiene el detalle de un proveedor por ID */
  async getById(proveedorId: string): Promise<CompanySupplierDetailDto> {
    const res = await apiClient.get<CompanySupplierDetailDto>(`/company/suppliers/${proveedorId}`)
    return res.data
  },

  /** Crea un nuevo proveedor */
  async create(data: CreateCompanySupplierRequestDto): Promise<CompanySupplierDetailDto> {
    const res = await apiClient.post<CompanySupplierDetailDto>('/company/suppliers', data)
    return res.data
  },

  /** Actualiza un proveedor existente */
  async update(proveedorId: string, data: UpdateCompanySupplierRequestDto): Promise<CompanySupplierDetailDto> {
    const res = await apiClient.put<CompanySupplierDetailDto>(`/company/suppliers/${proveedorId}`, data)
    return res.data
  },

  /** Cambia el estado (Activo / Inactivo) de un proveedor */
  async changeStatus(proveedorId: string, data: ChangeCompanySupplierStatusRequestDto): Promise<void> {
    await apiClient.patch(`/company/suppliers/${proveedorId}/status`, data)
  },
}
