// 更新IPO数据解析
const ipoInfo = computed(() => ({
  // 基本信息
  listDate: parsed.value?.ipo?.listDate || fallbackListDate.value || '-',
  onlineIssueDate: parsed.value?.ipo?.onlineIssueDate || '-',
  
  // 价格信息
  firstOpen: parsed.value?.ipo?.firstOpen || '-',
  firstClose: parsed.value?.ipo?.firstClose || '-',
  issuePrice: parsed.value?.ipo?.issuePrice || '-',
  faceValue: parsed.value?.ipo?.faceValue || '-',
  
  // 发行信息
  method: parsed.value?.ipo?.method || '-',
  issueVolume: parsed.value?.ipo?.issueVolume || '-',
  issueVolumeUnit: parsed.value?.ipo?.issueVolumeUnit || '股',
  issueVolumeAbs: parsed.value?.ipo?.issueVolumeAbs || '',
  
  // 资金信息
  totalMv: parsed.value?.ipo?.totalMv || '-',
  issueFee: parsed.value?.ipo?.issueFee || '-',
  netProceeds: parsed.value?.ipo?.netProceeds || '-',
  
  // 股东信息
  oldShareholderVolume: parsed.value?.ipo?.oldShareholderVolume || '-',
  oldShareholderRatio: parsed.value?.ipo?.oldShareholderRatio || '-',
  
  // 中签率信息
  secondaryMarketRate: parsed.value?.ipo?.secondaryMarketRate || '-',
  
  // 认购信息
  onlineOversubscription: parsed.value?.ipo?.onlineOversubscription || '-',
  offlineOversubscription: parsed.value?.ipo?.offlineOversubscription || '-',
  offlineValidVolume: parsed.value?.ipo?.offlineValidVolume || '-',
  paidUpShares: parsed.value?.ipo?.paidUpShares || '-',
  abandonedShares: parsed.value?.ipo?.abandonedShares || '-',
  
  // 市盈率信息
  dilutedPe: parsed.value?.ipo?.dilutedPe || '-',
  weightedPe: parsed.value?.ipo?.weightedPe || '-',
  
  // 机构信息
  underwriter: parsed.value?.ipo?.underwriter || '-',
  sponsor: parsed.value?.ipo?.sponsor || '-'
}))
