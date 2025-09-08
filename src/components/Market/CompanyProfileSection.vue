<template>
  <CompanyProfile 
    :symbol="symbol" 
    :market="market"
  />
</template>

<script setup lang="ts">
import CompanyProfile from '../CompanyProfile.vue'
import './CompanyProfileSection.css'

interface Props {
  symbol?: string
  market?: 'SH' | 'SZ'
}

// 直接在组件中定义默认属性，避免引用外部变量
const props = withDefaults(defineProps<Props>(), {
  symbol: '',
  market: 'SZ'
})
</script>