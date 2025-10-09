import { ref } from 'vue'
import { marketApi } from './marketApi'
import type { IndustryAnalysisData } from './types/industryAnalysisTypes'

/**
 * 行业分析数据管理
 */
export function useIndustryAnalysis() {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<IndustryAnalysisData | null>(null)

  /**
   * 获取行业分析数据
   */
  const fetchData = async (symbol: string, market: 'SH' | 'SZ', limit: number = 1) => {
    if (!symbol || !market) {
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await marketApi.getIndustryAnalysis(symbol, market, limit)

      if (response && response.data && response.data.items && response.data.items.length > 0) {
        const item = response.data.items[0]
        if (item.content) {
          // 处理内容中的特殊字符
          let cleanContent = item.content
            .replace(//g, '') // 移除特殊空白字符
            .replace(/\r\n/g, '\n') // 统一换行符
            .replace(/\s+$/gm, '') // 移除行尾空白字符
            .trim()
          
          // 特殊处理行业分析数据中的乱码问题
          cleanContent = cleanContent
            .replace(/【\s*1\.\s*行\s*业\s*地\s*位\s*】\s*/g, '【1.行业地位】')
            .replace(/【\s*公\s*司\s*行\s*情\s*数\s*据\s*】\s*/g, '【公司行情数据】')
            .replace(/【\s*公\s*司\s*市\s*值\s*数\s*据\s*】\s*/g, '【公司市值数据】')
            .replace(/【\s*公\s*司\s*主\s*要\s*财\s*务\s*数\s*据\s*】\s*/g, '【公司主要财务数据】')
            .replace(/【\s*公\s*司\s*成\s*长\s*能\s*力\s*】\s*/g, '【公司成长能力】')
            .replace(/【\s*公\s*司\s*收\s*益\s*能\s*力\s*】\s*/g, '【公司收益能力】')
            .replace(/【\s*2\.\s*所\s*属\s*行\s*业\s*】\s*/g, '【2.所属行业】')
            .replace(/【\s*3\.\s*行\s*业\s*动\s*态\s*】\s*/g, '【3.行业动态】')
          
          data.value = {
            content: cleanContent
          }
        } else {
          data.value = {
            content: ''
          }
        }
      } else {
        data.value = {
          content: ''
        }
      }
    } catch (err) {
      console.error('获取行业分析数据失败:', err)
      error.value = err instanceof Error ? err.message : '获取数据失败'
      data.value = {
        content: ''
      }
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    error,
    data,
    fetchData
  }
}