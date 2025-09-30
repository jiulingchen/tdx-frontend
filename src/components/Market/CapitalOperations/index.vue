<template>
  <div class="capital-operations-container">
    <FundingSourceSection
      :data="capitalOperationsData?.fundingSource"
      :loading="loading"
    />
    <ProjectInvestmentSection
      :data="capitalOperationsData?.projectInvestment"
      :loading="loading"
    />
    <EquityInvestmentSection
      :data="capitalOperationsData?.equityInvestment"
      :loading="loading"
    />
    <EquityTransferSection
      :data="capitalOperationsData?.equityTransfer"
      :loading="loading"
    />
    <MergerAcquisitionSection
      :data="capitalOperationsData?.mergerAcquisition"
      :loading="loading"
    />
    <AssetSaleSection
      :data="capitalOperationsData?.assetSale"
      :loading="loading"
    />
    <EquityPledgeSection
      :data="capitalOperationsData?.equityPledge"
      :loading="loading"
    />
    <EquityFreezeSection
      :data="capitalOperationsData?.equityFreeze"
      :loading="loading"
    />
    <ShareRepurchaseSection
      :data="capitalOperationsData?.shareRepurchase"
      :loading="loading"
    />
    <MajorGuaranteeSection
      :data="capitalOperationsData?.majorGuarantee"
      :loading="loading"
    />
  </div>
</template>

<script setup lang="ts">
import { watch, onMounted } from 'vue'
import { useCapitalOperations } from '@/modules/market/capitalOperations'
import FundingSourceSection from './FundingSourceSection.vue'
import ProjectInvestmentSection from './ProjectInvestmentSection.vue'
import EquityInvestmentSection from './EquityInvestmentSection.vue'
import EquityTransferSection from './EquityTransferSection.vue'
import MergerAcquisitionSection from './MergerAcquisitionSection.vue'
import AssetSaleSection from './AssetSaleSection.vue'
import EquityPledgeSection from './EquityPledgeSection.vue'
import EquityFreezeSection from './EquityFreezeSection.vue'
import ShareRepurchaseSection from './ShareRepurchaseSection.vue'
import MajorGuaranteeSection from './MajorGuaranteeSection.vue'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
}>()

// 使用资本运作数据管理
const { capitalOperationsData, loading, fetchCapitalOperations } = useCapitalOperations(props)


watch(() => [props.symbol, props.market], () => {
  if (props.symbol && props.market) {
    fetchCapitalOperations(props.symbol, props.market)
  }
})


onMounted(() => {
  if (props.symbol && props.market) {
    fetchCapitalOperations(props.symbol, props.market)
  }
})
</script>

<style scoped>
.capital-operations-container {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
