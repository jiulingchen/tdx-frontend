const fs = require('fs');
const path = require('path');

// Read the file
const filePath = 'src/views/Market.vue';
let content = fs.readFileSync(filePath, 'utf8');

// Replace the fetchStockListUI function
const oldFunction = `async function fetchStockListUI() {
  listLoading.value = true
  try {
    const res = await marketStore.fetchStockListPaged(listMarket.value, listPage.value, listPageSize.value)
    listTotal.value = res.total
    listPage.value = res.page
    listPageSize.value = res.size
    listItems.value = Array.isArray(res.data) ? res.data : []
  } catch (e: any) {
    ElMessage.error(e?.message || '获取股票列表失败')
    listItems.value = []
    listTotal.value = 0
  } finally {
    listLoading.value = false
  }
}`;

const newFunction = `async function fetchStockListUI() {
  listLoading.value = true
  try {
    // Use non-paged API and implement pagination in frontend
    const allRes = await marketStore.fetchStockList(listMarket.value)
    const allItems = Array.isArray(allRes.items) ? allRes.items : []
    listTotal.value = allRes.count
    
    // Calculate pagination
    const startIndex = (listPage.value - 1) * listPageSize.value
    const endIndex = startIndex + listPageSize.value
    listItems.value = allItems.slice(startIndex, endIndex)
  } catch (e: any) {
    ElMessage.error(e?.message || '获取股票列表失败')
    listItems.value = []
    listTotal.value = 0
  } finally {
    listLoading.value = false
  }
}`;

content = content.replace(oldFunction, newFunction);

// Write the file back
fs.writeFileSync(filePath, content, 'utf8');
console.log('File updated successfully');
