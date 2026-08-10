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
    <div class="w-1/3 max-w-sm rounded-lg border border-slate-700 bg-slate-800 p-5 shadow-lg shadow-black/50 flex flex-col">
      <div class="flex justify-between items-center mb-4">
        <h3 class="font-serif font-bold text-slate-200">Historial de Chat</h3>
        <Button icon="pi pi-plus" size="small" @click="startNewConversation" title="Nueva Conversación" />
      </div>
      <div class="flex-1 overflow-y-auto space-y-2">
        <div 
          v-for="conv in conversations" 
          :key="conv.id" 
          @click="selectConversation(conv)"
          class="p-3 rounded-lg border border-slate-700 bg-slate-900/30 cursor-pointer hover:bg-slate-700/50 transition-colors"
          :class="{'bg-[#c59b48]/15 border-[#c59b48]/30 text-[#c59b48]': activeConversation?.id === conv.id}"
        >
          <p class="text-sm font-medium truncate" :class="activeConversation?.id === conv.id ? 'text-[#c59b48]' : 'text-slate-200'">{{ conv.titulo || 'Conversación' }}</p>
          <p class="text-xs text-slate-400 mt-1">{{ conv.fechaCreacion }}</p>
        </div>
      </div>
    </div>

    <!-- Chat Area -->
    <div class="flex-1 rounded-lg border border-slate-700 bg-slate-800 shadow-lg shadow-black/50 flex flex-col overflow-hidden">
      <div class="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
        <div>
          <h2 class="font-serif font-bold text-slate-50">Asistente de IA Copilot</h2>
          <p class="text-xs text-slate-400">Consulta métricas, pide resúmenes o previsiones</p>
        </div>
        <div class="flex gap-2">
          <Button label="Generar Resumen Ejecutivo" size="small" outlined class="!border-[#c59b48] !text-[#c59b48] hover:!bg-[#c59b48]/10" @click="actionSummary" />
          <Button label="Explicar Diagnóstico" size="small" outlined class="!border-[#c59b48] !text-[#c59b48] hover:!bg-[#c59b48]/10" />
        </div>
      </div>

      <div id="chat-container" class="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-900/40">
        <div v-if="!activeConversation" class="h-full flex flex-col items-center justify-center text-slate-400">
          <i class="pi pi-sparkles text-4xl mb-4 text-[#c59b48]"></i>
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
              class="p-4 rounded-xl"
              :class="msg.rol === 'user' ? 'bg-[#c59b48] text-slate-950 rounded-tr-none font-semibold shadow-sm' : 'bg-slate-700 text-slate-100 rounded-tl-none shadow-sm'"
            >
              <p class="text-sm whitespace-pre-wrap">{{ msg.contenido }}</p>
            </div>
          </div>
          <div v-if="sending" class="flex max-w-[80%]">
             <div class="p-4 rounded-xl bg-slate-700 text-slate-400 rounded-tl-none shadow-sm flex items-center gap-2">
                <i class="pi pi-spin pi-spinner"></i>
                <span class="text-sm">Escribiendo...</span>
             </div>
          </div>
        </template>
      </div>

      <div class="p-4 bg-slate-800 border-t border-slate-700">
        <form @submit.prevent="sendMessage" class="flex gap-2">
          <InputText 
            v-model="newMessage" 
            placeholder="Escribe tu mensaje..." 
            class="flex-1 bg-slate-900 border-slate-700 text-white"
            :disabled="!activeConversation || sending"
          />
          <Button 
            type="submit" 
            icon="pi pi-send" 
            class="!bg-[#c59b48] hover:!bg-[#b0893f] !text-slate-950 !border-none"
            :disabled="!activeConversation || !newMessage.trim() || sending"
            :loading="sending"
          />
        </form>
      </div>
    </div>
  </div>
</template>
