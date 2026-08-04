<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import { companySettingsService } from '@/services/companySettingsService'

const toast = useToast()
const saving = ref(false)

const form = ref({
  nombreComercial: '',
  razonSocial: '',
  rnc: '',
  correo: '',
  telefono: '',
  tipoNegocioId: '',
  pais: '',
  provincia: '',
  municipio: '',
  zonaHoraria: '',
  moneda: '',
})

const tiposNegocio = ref([
  { id: '1', nombre: 'Retail / Minimarket' },
  { id: '2', nombre: 'Servicios' },
  { id: '3', nombre: 'Manufactura' },
])

const zonasHorarias = ref([
  { label: 'America/Santo_Domingo (AST)', value: 'America/Santo_Domingo' },
  { label: 'America/New_York (EST)', value: 'America/New_York' },
])

const monedas = ref([
  { label: 'Peso Dominicano (DOP)', value: 'DOP' },
  { label: 'Dólar Estadounidense (USD)', value: 'USD' },
  { label: 'Euro (EUR)', value: 'EUR' },
])

const loadData = async () => {
  try {
    const res = await companySettingsService.getSettings()
    form.value = {
      nombreComercial: res.nombreComercial || '',
      razonSocial: res.razonSocial || '',
      rnc: res.rnc || '',
      correo: res.correo || '',
      telefono: res.telefono || '',
      tipoNegocioId: res.tipoNegocioId || '1',
      pais: res.pais || 'República Dominicana',
      provincia: res.provincia || 'Distrito Nacional',
      municipio: res.municipio || 'Santo Domingo',
      zonaHoraria: res.zonaHoraria || 'America/Santo_Domingo',
      moneda: res.moneda || 'DOP',
    }
  } catch (error) {
    // Fallback inicial
    form.value = {
      nombreComercial: 'Minimarket San José Demo',
      razonSocial: 'Minimarket San José SRL',
      rnc: '131-45678-9',
      correo: 'contacto@sanjose.com',
      telefono: '809-555-0199',
      tipoNegocioId: '1',
      pais: 'República Dominicana',
      provincia: 'Distrito Nacional',
      municipio: 'Santo Domingo',
      zonaHoraria: 'America/Santo_Domingo',
      moneda: 'DOP',
    }
  }
}

const saveSettings = async () => {
  saving.value = true
  try {
    await companySettingsService.updateGeneral({
      nombreComercial: form.value.nombreComercial,
      razonSocial: form.value.razonSocial,
      rnc: form.value.rnc,
      correo: form.value.correo,
      telefono: form.value.telefono,
      tipoNegocioId: form.value.tipoNegocioId,
    })
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Configuración guardada correctamente.', life: 3000 })
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar la configuración.', life: 3000 })
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6 p-2 sm:p-4">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900">Configuración de la Empresa</h1>
      <p class="text-sm text-slate-500">Gestiona los datos generales, ubicación y preferencias de moneda.</p>
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <Tabs value="generales">
        <TabList class="border-b border-slate-200">
          <Tab value="generales" class="font-semibold text-slate-700">Datos Generales</Tab>
          <Tab value="ubicacion" class="font-semibold text-slate-700">Ubicación & Zona Horaria</Tab>
          <Tab value="moneda" class="font-semibold text-slate-700">Moneda</Tab>
        </TabList>

        <TabPanels class="pt-4">
          <TabPanel value="generales">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl pt-2">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nombre Comercial</label>
                <InputText v-model="form.nombreComercial" class="w-full" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Razón Social</label>
                <InputText v-model="form.razonSocial" class="w-full" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">RNC / Identificación</label>
                <InputText v-model="form.rnc" class="w-full" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Correo Electrónico</label>
                <InputText v-model="form.correo" type="email" class="w-full" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Teléfono</label>
                <InputText v-model="form.telefono" class="w-full" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Tipo de Negocio</label>
                <Dropdown v-model="form.tipoNegocioId" :options="tiposNegocio" optionLabel="nombre" optionValue="id" placeholder="Seleccione un tipo" class="w-full" />
              </div>
            </div>
          </TabPanel>

          <TabPanel value="ubicacion">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl pt-2">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">País</label>
                <InputText v-model="form.pais" class="w-full" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Provincia / Estado</label>
                <InputText v-model="form.provincia" class="w-full" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Municipio / Ciudad</label>
                <InputText v-model="form.municipio" class="w-full" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Zona Horaria</label>
                <Dropdown v-model="form.zonaHoraria" :options="zonasHorarias" optionLabel="label" optionValue="value" placeholder="Seleccione zona horaria" class="w-full" />
              </div>
            </div>
          </TabPanel>

          <TabPanel value="moneda">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl pt-2">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Moneda Principal</label>
                <Dropdown v-model="form.moneda" :options="monedas" optionLabel="label" optionValue="value" placeholder="Seleccione moneda" class="w-full" />
              </div>
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>

      <div class="mt-8 flex justify-end border-t border-slate-100 pt-4">
        <Button label="Guardar Cambios" icon="pi pi-save" @click="saveSettings" :loading="saving" severity="success" />
      </div>
    </div>
  </div>
</template>
