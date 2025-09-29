<template>
  <ShareholdersSection 
    :symbol="props.symbol" 
    :market="props.market" 
    :limit="props.limit"
  />
</template>

<script setup lang="ts">
import ShareholdersSection from './ShareholdersSection.vue'
import type { ShareholdersSectionProps } from '../../../modules/market/types/shareholdersTypes'

// Props
const props = defineProps<ShareholdersSectionProps>()
</script>
