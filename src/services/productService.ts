import apiClient from './api'
import type {
  ChangeCompanyProductStatusRequestDto,
  CompanyProductDetailDto,
  CompanyProductListItemDto,
  CompanyProductQueryDto,
  CreateCompanyProductRequestDto,
  PagedResult,
  UpdateCompanyProductRequestDto,
} from '@/types'

export const productService = {
  /** Obtiene el listado paginado de productos de la empresa */
  async getPaged(params?: CompanyProductQueryDto): Promise<PagedResult<CompanyProductListItemDto>> {
    const res = await apiClient.get<PagedResult<CompanyProductListItemDto>>('/company/products', { params })
    return res.data
  },

  /** Obtiene el detalle completo de un producto por su ID */
  async getById(productoId: string): Promise<CompanyProductDetailDto> {
    const res = await apiClient.get<CompanyProductDetailDto>(`/company/products/${productoId}`)
    return res.data
  },

  /** Crea un nuevo producto */
  async create(data: CreateCompanyProductRequestDto): Promise<CompanyProductDetailDto> {
    const res = await apiClient.post<CompanyProductDetailDto>('/company/products', data)
    return res.data
  },

  /** Actualiza un producto existente */
  async update(productoId: string, data: UpdateCompanyProductRequestDto): Promise<CompanyProductDetailDto> {
    const res = await apiClient.put<CompanyProductDetailDto>(`/company/products/${productoId}`, data)
    return res.data
  },

  /** Cambia el estado (Activo / Inactivo) de un producto */
  async changeStatus(productoId: string, data: ChangeCompanyProductStatusRequestDto): Promise<void> {
    await apiClient.patch(`/company/products/${productoId}/status`, data)
  },
}
