<script setup lang="ts">
/**
 * App - Componente raiz
 * --------------------------------------------------------------
 * Monta el layout principal y el contenedor global de Toast usado
 * para las alertas instantaneas de stock bajo (Patron Observador).
 */
import Toast from 'primevue/toast'
import AppLayout from '@/components/AppLayout.vue'
</script>

<template>
  <Toast position="top-right" />
  <AppLayout />
</template>
