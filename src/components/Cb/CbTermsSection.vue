<template>
  <div class="cb-component-card">
    <div class="cb-component-header">
      <div class="cb-header-left">
        <el-icon class="cb-header-icon"><Document /></el-icon>
        <div class="cb-header-text">
          <span class="cb-header-title">条款信息</span>
        </div>
      </div>
    </div>
    <div class="cb-component-content">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="转股条款" name="conversion">
          <div v-if="conversionTerms && !loading.conversion" class="terms-content">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="转股价格">{{ conversionTerms.conversionPrice }}元</el-descriptions-item>
              <el-descriptions-item label="转股比例">{{ conversionTerms.conversionRatio }}</el-descriptions-item>
              <el-descriptions-item label="转股起始日">{{ conversionTerms.conversionStartDate }}</el-descriptions-item>
              <el-descriptions-item label="转股截止日">{{ conversionTerms.conversionEndDate }}</el-descriptions-item>
            </el-descriptions>
            
            <div v-if="conversionTerms.priceAdjustmentClauses && conversionTerms.priceAdjustmentClauses.length > 0" class="clauses-section">
              <h4>转股价格调整条款</h4>
              <el-table :data="conversionTerms.priceAdjustmentClauses" style="width: 100%" border>
                <el-table-column prop="trigger" label="触发条件" />
                <el-table-column prop="adjustment" label="调整方式" />
                <el-table-column prop="effectiveDate" label="生效日期" />
                <el-table-column prop="description" label="条款描述" />
              </el-table>
            </div>
            
            <div v-if="conversionTerms.conversionRestrictions && conversionTerms.conversionRestrictions.length > 0" class="restrictions-section">
              <h4>转股限制条件</h4>
              <el-tag v-for="(restriction, index) in conversionTerms.conversionRestrictions" :key="index" type="warning" style="margin-right: 10px; margin-bottom: 10px;">
                {{ restriction }}
              </el-tag>
            </div>
          </div>
          <div v-else-if="loading.conversion" class="loading">
            <el-skeleton animated />
          </div>
          <div v-else class="no-data">
            <el-empty description="暂无转股条款信息" />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="赎回条款" name="call">
          <div v-if="callTerms && !loading.call" class="terms-content">
            <el-card class="term-card">
              <template #header>
                <div class="card-header">
                  <span>有条件赎回条款</span>
                </div>
              </template>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="触发价格">{{ callTerms.conditionalCall.triggerPrice }}元</el-descriptions-item>
                <el-descriptions-item label="触发条件">{{ callTerms.conditionalCall.triggerCondition }}</el-descriptions-item>
                <el-descriptions-item label="赎回价格">{{ callTerms.conditionalCall.callPrice }}元</el-descriptions-item>
                <el-descriptions-item label="赎回起始日">{{ callTerms.conditionalCall.callStartDate }}</el-descriptions-item>
                <el-descriptions-item label="赎回截止日">{{ callTerms.conditionalCall.callEndDate }}</el-descriptions-item>
                <el-descriptions-item label="公告天数">{{ callTerms.conditionalCall.noticeDays }}天</el-descriptions-item>
              </el-descriptions>
            </el-card>
            
            <el-card class="term-card" style="margin-top: 20px;">
              <template #header>
                <div class="card-header">
                  <span>到期赎回条款</span>
                </div>
              </template>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="赎回价格">{{ callTerms.maturityCall.callPrice }}元</el-descriptions-item>
                <el-descriptions-item label="赎回日期">{{ callTerms.maturityCall.callDate }}</el-descriptions-item>
                <el-descriptions-item label="条款描述" :span="2">{{ callTerms.maturityCall.description }}</el-descriptions-item>
              </el-descriptions>
            </el-card>
          </div>
          <div v-else-if="loading.call" class="loading">
            <el-skeleton animated />
          </div>
          <div v-else class="no-data">
            <el-empty description="暂无赎回条款信息" />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="回售条款" name="put">
          <div v-if="putTerms && !loading.put" class="terms-content">
            <el-card class="term-card">
              <template #header>
                <div class="card-header">
                  <span>有条件回售条款</span>
                </div>
              </template>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="触发价格">{{ putTerms.conditionalPut.triggerPrice }}元</el-descriptions-item>
                <el-descriptions-item label="触发条件">{{ putTerms.conditionalPut.triggerCondition }}</el-descriptions-item>
                <el-descriptions-item label="回售价格">{{ putTerms.conditionalPut.putPrice }}元</el-descriptions-item>
                <el-descriptions-item label="回售起始日">{{ putTerms.conditionalPut.putStartDate }}</el-descriptions-item>
                <el-descriptions-item label="回售截止日">{{ putTerms.conditionalPut.putEndDate }}</el-descriptions-item>
                <el-descriptions-item label="公告天数">{{ putTerms.conditionalPut.noticeDays }}天</el-descriptions-item>
              </el-descriptions>
            </el-card>
            
            <el-card class="term-card" style="margin-top: 20px;">
              <template #header>
                <div class="card-header">
                  <span>到期回售条款</span>
                </div>
              </template>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="回售价格">{{ putTerms.maturityPut.putPrice }}元</el-descriptions-item>
                <el-descriptions-item label="回售日期">{{ putTerms.maturityPut.putDate }}</el-descriptions-item>
                <el-descriptions-item label="条款描述" :span="2">{{ putTerms.maturityPut.description }}</el-descriptions-item>
              </el-descriptions>
            </el-card>
          </div>
          <div v-else-if="loading.put" class="loading">
            <el-skeleton animated />
          </div>
          <div v-else class="no-data">
            <el-empty description="暂无回售条款信息" />
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Document } from '@element-plus/icons-vue'
import { CbApiService } from '@/modules/cb/cbApiService'
import type { ConversionTerms, CallTerms, PutTerms } from '@/modules/cb/types/cbTypes'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
}>()

const activeTab = ref('conversion')
const conversionTerms = ref<ConversionTerms | null>(null)
const callTerms = ref<CallTerms | null>(null)
const putTerms = ref<PutTerms | null>(null)

const loading = ref({
  conversion: false,
  call: false,
  put: false
})

const fetchConversionTerms = async () => {
  if (!props.symbol || !props.market) return
  
  try {
    loading.value.conversion = true
    const response = await CbApiService.terms.getConversionTerms({
      symbol: props.symbol,
      market: props.market
    })
    
    if (response.success && response.data) {
      conversionTerms.value = response.data
    }
  } catch (error) {
    console.error('获取转股条款失败:', error)
  } finally {
    loading.value.conversion = false
  }
}

const fetchCallTerms = async () => {
  if (!props.symbol || !props.market) return
  
  try {
    loading.value.call = true
    const response = await CbApiService.terms.getCallTerms({
      symbol: props.symbol,
      market: props.market
    })
    
    if (response.success && response.data) {
      callTerms.value = response.data
    }
  } catch (error) {
    console.error('获取赎回条款失败:', error)
  } finally {
    loading.value.call = false
  }
}

const fetchPutTerms = async () => {
  if (!props.symbol || !props.market) return
  
  try {
    loading.value.put = true
    const response = await CbApiService.terms.getPutTerms({
      symbol: props.symbol,
      market: props.market
    })
    
    if (response.success && response.data) {
      putTerms.value = response.data
    }
  } catch (error) {
    console.error('获取回售条款失败:', error)
  } finally {
    loading.value.put = false
  }
}

// 监听参数变化，重新获取数据
watch(() => [props.symbol, props.market], () => {
  fetchConversionTerms()
  fetchCallTerms()
  fetchPutTerms()
}, { immediate: true })
</script>

<style scoped>
@import '@/assets/styles/components/CbComponents.css';

.terms-content {
  padding: 20px 0;
}

.clauses-section {
  margin-top: 20px;
}

.clauses-section h4 {
  margin-bottom: 10px;
  color: #606266;
}

.restrictions-section {
  margin-top: 20px;
}

.restrictions-section h4 {
  margin-bottom: 10px;
  color: #606266;
}

.term-card {
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.card-header {
  font-weight: bold;
  color: #303133;
}

.loading {
  padding: 20px;
}

.no-data {
  padding: 40px 0;
  text-align: center;
}
</style>