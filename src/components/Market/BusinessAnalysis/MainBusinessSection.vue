<template>
  <div class="main-business-content">
    <!-- 经营范围 -->
    <div class="business-scope" v-if="data.businessScope">
      <div class="scope-content">{{ data.businessScope }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MainBusinessData } from '@/modules/market/types/businessAnalysisTypes'

// Props
defineProps<{
  data: MainBusinessData
}>()
</script>

<style scoped>
.main-business-content {
  padding: 20px;
}

.business-scope {
  margin-bottom: 16px;
}

.scope-content {
  font-size: 14px;
  color: #333;
  line-height: 1.6;
  word-break: break-word;
  text-align: justify;
  padding: 8px 0;
}

@media (max-width: 768px) {
  .main-business-content {
    padding: 16px;
  }
  
  .scope-content {
    font-size: 13px;
    line-height: 1.5;
  }
}
</style>
