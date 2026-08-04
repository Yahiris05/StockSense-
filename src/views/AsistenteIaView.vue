<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import InputText from 'primevue/inputtext'
import Button from 'primevue/button'
import { aiService } from '@/services/aiService'
import { useToast } from 'primevue/usetoast'

const toast = useToast()

const conversations = ref<any[]>([])
const activeConversation = ref<any>(null)
const messages = ref<any[]>([])
const newMessage = ref('')
const loading = ref(false)
const sending = ref(false)

const loadConversations = async () => {
  try {
    conversations.value = await aiService.getConversations()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las conversaciones', life: 3000 })
  }
}

const selectConversation = async (conv: any) => {
  loading.value = true
  try {
    const detail = await aiService.getConversationById(conv.id)
    activeConversation.value = detail
    messages.value = detail.mensajes || []
    scrollToBottom()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar la conversación', life: 3000 })
  } finally {
    loading.value = false
  }
}

const startNewConversation = async () => {
  loading.value = true
  try {
    const newConv = await aiService.createConversation({ titulo: 'Nueva Conversación' })
    activeConversation.value = newConv
    messages.value = []
    await loadConversations()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al iniciar conversación', life: 3000 })
  } finally {
    loading.value = false
  }
}

const sendMessage = async () => {
  if (!newMessage.value.trim() || !activeConversation.value) return
  
  const userMsg = { rol: 'user', contenido: newMessage.value }
  messages.value.push(userMsg)
  
  const payload = { mensaje: newMessage.value }
  newMessage.value = ''
  sending.value = true
  scrollToBottom()

  try {
    const updatedConv = await aiService.addMessage(activeConversation.value.id, payload)
    messages.value = updatedConv.mensajes || []
    scrollToBottom()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al enviar el mensaje', life: 3000 })
  } finally {
    sending.value = false
  }
}

const actionSummary = async () => {
  loading.value = true
  try {
    const res = await aiService.getBusinessSummary()
    if (!activeConversation.value) {
      await startNewConversation()
    }
    messages.value.push({ rol: 'assistant', contenido: res.resumenEjecutivo })
    scrollToBottom()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Error al generar el resumen', life: 3000 })
  } finally {
    loading.value = false
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    const container = document.getElementById('chat-container')
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  })
}

onMounted(() => {
  loadConversations()
})
</script>

<template>
  <div class="h-[calc(100vh-8rem)] flex gap-6">
    <!-- Sidebar -->
    <div class="w-1/3 max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
      <div class="flex justify-between items-center mb-4">
        <h3 class="font-semibold text-slate-700">Historial de Chat</h3>
        <Button icon="pi pi-plus" size="small" @click="startNewConversation" title="Nueva Conversación" />
      </div>
      <div class="flex-1 overflow-y-auto space-y-2">
        <div 
          v-for="conv in conversations" 
          :key="conv.id" 
          @click="selectConversation(conv)"
          class="p-3 rounded-lg border border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors"
          :class="{'bg-emerald-50 border-emerald-200': activeConversation?.id === conv.id}"
        >
          <p class="text-sm font-medium text-slate-800 truncate">{{ conv.titulo || 'Conversación' }}</p>
          <p class="text-xs text-slate-500">{{ conv.fechaCreacion }}</p>
        </div>
      </div>
    </div>

    <!-- Chat Area -->
    <div class="flex-1 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col overflow-hidden">
      <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <div>
          <h2 class="font-semibold text-slate-800">Asistente de IA Copilot</h2>
          <p class="text-xs text-slate-500">Consulta métricas, pide resúmenes o previsiones</p>
        </div>
        <div class="flex gap-2">
          <Button label="Generar Resumen Ejecutivo" size="small" outlined @click="actionSummary" />
          <Button label="Explicar Diagnóstico de Inventario" size="small" outlined severity="info" />
        </div>
      </div>

      <div id="chat-container" class="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        <div v-if="!activeConversation" class="h-full flex flex-col items-center justify-center text-slate-400">
          <i class="pi pi-sparkles text-4xl mb-4 text-emerald-500"></i>
          <p>Selecciona o inicia una conversación para comenzar</p>
        </div>
        
        <template v-else>
          <div 
            v-for="(msg, idx) in messages" 
            :key="idx" 
            class="flex max-w-[80%]"
            :class="msg.rol === 'user' ? 'ml-auto justify-end' : ''"
          >
            <div 
              class="p-4 rounded-2xl"
              :class="msg.rol === 'user' ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'"
            >
              <p class="text-sm whitespace-pre-wrap">{{ msg.contenido }}</p>
            </div>
          </div>
          <div v-if="sending" class="flex max-w-[80%]">
             <div class="p-4 rounded-2xl bg-white border border-slate-200 text-slate-500 rounded-tl-none shadow-sm flex items-center gap-2">
                <i class="pi pi-spin pi-spinner"></i>
                <span class="text-sm">Escribiendo...</span>
             </div>
          </div>
        </template>
      </div>

      <div class="p-4 bg-white border-t border-slate-100">
        <form @submit.prevent="sendMessage" class="flex gap-2">
          <InputText 
            v-model="newMessage" 
            placeholder="Escribe tu mensaje..." 
            class="flex-1"
            :disabled="!activeConversation || sending"
          />
          <Button 
            type="submit" 
            icon="pi pi-send" 
            :disabled="!activeConversation || !newMessage.trim() || sending"
            :loading="sending"
          />
        </form>
      </div>
    </div>
  </div>
</template>
