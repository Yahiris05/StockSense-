import apiClient from './api'
import type {
  CompanySettingsDto,
  UpdateCompanyCurrencyRequestDto,
  UpdateCompanyLocationRequestDto,
  UpdateCompanySettingsRequestDto,
} from '@/types'

export const companySettingsService = {
  /** Obtiene la configuración general de la empresa activa */
  async getSettings(): Promise<CompanySettingsDto> {
    const res = await apiClient.get<CompanySettingsDto>('/company/settings')
    return res.data
  },

  /** Actualiza los datos generales de la empresa */
  async updateGeneral(data: UpdateCompanySettingsRequestDto): Promise<CompanySettingsDto> {
    const res = await apiClient.put<CompanySettingsDto>('/company/settings', data)
    return res.data
  },

  /** Actualiza la ubicación y zona horaria de la empresa */
  async updateLocation(data: UpdateCompanyLocationRequestDto): Promise<CompanySettingsDto> {
    const res = await apiClient.put<CompanySettingsDto>('/company/settings/location', data)
    return res.data
  },

  /** Actualiza la moneda de operación de la empresa */
  async updateCurrency(data: UpdateCompanyCurrencyRequestDto): Promise<CompanySettingsDto> {
    const res = await apiClient.put<CompanySettingsDto>('/company/settings/currency', data)
    return res.data
  },
}
