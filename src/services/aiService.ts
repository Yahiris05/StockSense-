import apiClient from './api'
import type {
  AddAiConversationMessageRequestDto,
  AiAnalysisResponseDto,
  AiConversationDetailDto,
  AiConversationListItemDto,
  AiUsageDto,
  BusinessSummaryResponseDto,
  CompanyAiChatRequestDto,
  CreateAiConversationRequestDto,
} from '@/types'

export const aiService = {
  /** Solicita un resumen ejecutivo inteligente del negocio */
  async getBusinessSummary(): Promise<BusinessSummaryResponseDto> {
    const res = await apiClient.post<BusinessSummaryResponseDto>('/company/ai/business-summary')
    return res.data
  },

  /** Solicita una explicación de IA para el pronóstico de un producto */
  async getForecastExplanation(productoId: string): Promise<AiAnalysisResponseDto> {
    const res = await apiClient.post<AiAnalysisResponseDto>(`/company/ai/forecast-explanation/${productoId}`)
    return res.data
  },

  /** Solicita una explicación de IA para una recomendación de compra */
  async getRecommendationExplanation(recomendacionId: string): Promise<AiAnalysisResponseDto> {
    const res = await apiClient.post<AiAnalysisResponseDto>(`/company/ai/recommendations/${recomendacionId}/explain`)
    return res.data
  },

  /** Envía un mensaje directo al chat interactivo de IA */
  async sendChatMessage(data: CompanyAiChatRequestDto): Promise<AiAnalysisResponseDto> {
    const res = await apiClient.post<AiAnalysisResponseDto>('/company/ai/chat', data)
    return res.data
  },

  /** Obtiene las estadísticas de uso y consumo de tokens de IA */
  async getUsage(desdeUtc?: string, hastaUtc?: string): Promise<AiUsageDto> {
    const res = await apiClient.get<AiUsageDto>('/company/ai/usage', { params: { desdeUtc, hastaUtc } })
    return res.data
  },

  /** Obtiene el historial de conversaciones del asistente IA */
  async getConversations(): Promise<AiConversationListItemDto[]> {
    const res = await apiClient.get<AiConversationListItemDto[]>('/company/ai/conversations')
    return res.data
  },

  /** Obtiene el detalle y mensajes de una conversación */
  async getConversationById(conversacionId: string): Promise<AiConversationDetailDto> {
    const res = await apiClient.get<AiConversationDetailDto>(`/company/ai/conversations/${conversacionId}`)
    return res.data
  },

  /** Inicia una nueva conversación con el asistente IA */
  async createConversation(data: CreateAiConversationRequestDto): Promise<AiConversationDetailDto> {
    const res = await apiClient.post<AiConversationDetailDto>('/company/ai/conversations', data)
    return res.data
  },

  /** Agrega un mensaje a una conversación existente */
  async addMessage(conversacionId: string, data: AddAiConversationMessageRequestDto): Promise<AiConversationDetailDto> {
    const res = await apiClient.post<AiConversationDetailDto>(`/company/ai/conversations/${conversacionId}/messages`, data)
    return res.data
  },

  /** Cierra una conversación */
  async closeConversation(conversacionId: string): Promise<void> {
    await apiClient.patch(`/company/ai/conversations/${conversacionId}/close`)
  },
}
