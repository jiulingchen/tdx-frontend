<template>
  <ControllingShareholders 
    :symbol="symbol" 
    :market="market" 
    :limit="limit"
  />
</template>

<script setup lang="ts">
import ControllingShareholders from './ControllingShareholders.vue'
import type { ControllingShareholdersProps } from '../../../../modules/market/types/controllingShareholdersTypes'

// Props
defineProps<ControllingShareholdersProps>()
</script>
