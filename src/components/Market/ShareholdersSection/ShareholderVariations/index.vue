<template>
  <ShareholderVariations 
    :symbol="symbol" 
    :market="market" 
    :limit="limit"
  />
</template>

<script setup lang="ts">
import ShareholderVariations from './ShareholderVariations.vue'
import type { ShareholderVariationsProps } from '../../../../modules/market/types/shareholderVariationsTypes'

// Props
defineProps<ShareholderVariationsProps>()
</script>
