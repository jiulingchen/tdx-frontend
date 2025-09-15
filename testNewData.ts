// 测试新数据的解析
const newData = `【2.发行上市】
┌─────────────┬──────────────┬───────────────┬──────────────┐
｜网上发行日期              ｜                  2001-07-31｜上市日期                      ｜                  2001-08-27｜
├─────────────┼──────────────┼───────────────┼──────────────┤
｜发行方式                  ｜国有股存量发行,网上发行     ｜每股面值(元)                  ｜                      1.0000｜
├─────────────┼──────────────┼───────────────┼──────────────┤
｜发行量(股)                ｜                      7150万｜每股发行价(元)                ｜                     31.3900｜
├─────────────┼──────────────┼───────────────┼──────────────┤
｜老股东发售总量(股)        ｜                           -｜老股东发售总量占总发行量比(%) ｜                           -｜
├─────────────┼──────────────┼───────────────┼──────────────┤
｜发行费用(元)              ｜                 4220.5525万｜发行总市值(元)                ｜                   22.4439亿｜
├─────────────┼──────────────┼───────────────┼──────────────┤
｜募集资金净额(元)          ｜                   19.9814亿｜二级市场配售中签率(%)         ｜                           -｜
├─────────────┼──────────────┼───────────────┼──────────────┤
｜网下_超额认购倍数         ｜                           -｜网下_有效申购总量(股)         ｜                           -｜
├─────────────┼──────────────┼───────────────┼──────────────┤
｜网上_超额认购倍数         ｜                           -｜                              ｜                            ｜
├─────────────┼──────────────┼───────────────┼──────────────┤
｜缴款认购股份数(股)        ｜                         0.0｜放弃认购股份数(股)            ｜                         0.0｜
├─────────────┼──────────────┼───────────────┼──────────────┤
｜上市首日收盘价(元)        ｜                       35.55｜上市首日开盘价(元)            ｜                       34.51｜
├─────────────┼──────────────┼───────────────┼──────────────┤
｜每股摊薄市盈率            ｜                     23.9300｜每股加权市盈率                ｜                     20.3000｜
├─────────────┼──────────────┴───────────────┴──────────────┤
｜主承销商                  ｜南方证券股份有限公司                                                                      ｜
├─────────────┼─────────────────────────────────────────────┤
｜保荐人                    ｜南方证券有限公司,北京证券有限责任公司                                                     ｜
└─────────────┴─────────────────────────────────────────────┘`;

// 测试字段提取
function isBorder(line: string): boolean { 
  return /[┌┬┐├┼┤└┴┘─]+/.test(line) 
}

function normalizeLabelText(s: string): string {
  return s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^[|｜]+|[|｜]+$/g, '').trim()
}

function splitColumnsKeepEmpty(line: string): string[] {
  return line.split('｜').map(p => p.trim())
}

function collectFieldByColumn(section: string, label: string): string {
  const lines = section.split(/\r\n|\n/)
  let captured = ''
  let valueColIndex = -1
  let inCapture = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (isBorder(line)) { 
      if (inCapture) break; else continue 
    }
    if (!line.includes('｜')) continue
    const parts = splitColumnsKeepEmpty(line)
    // try find label cell on this line
    if (!inCapture) {
      for (let j = 0; j < parts.length; j++) {
        if (normalizeLabelText(parts[j]) === label) {
          valueColIndex = j + 1
          const val = parts[valueColIndex] || ''
          captured += (captured ? ' ' : '') + val.trim()
          inCapture = true
          break
        }
      }
    } else {
      // continuation lines: append same column index if exists
      if (valueColIndex >= 0 && valueColIndex < parts.length) {
        const val = parts[valueColIndex] || ''
        if (val) captured += (captured ? ' ' : '') + val.trim()
      } else {
        break
      }
    }
  }
  return captured.trim()
}

console.log('=== 新数据字段解析测试 ===');
console.log('网上发行日期:', collectFieldByColumn(newData, '网上发行日期'));
console.log('上市日期:', collectFieldByColumn(newData, '上市日期'));
console.log('发行方式:', collectFieldByColumn(newData, '发行方式'));
console.log('每股面值(元):', collectFieldByColumn(newData, '每股面值(元)'));
console.log('发行量(股):', collectFieldByColumn(newData, '发行量(股)'));
console.log('每股发行价(元):', collectFieldByColumn(newData, '每股发行价(元)'));
console.log('发行费用(元):', collectFieldByColumn(newData, '发行费用(元)'));
console.log('发行总市值(元):', collectFieldByColumn(newData, '发行总市值(元)'));
console.log('募集资金净额(元):', collectFieldByColumn(newData, '募集资金净额(元)'));
console.log('上市首日收盘价(元):', collectFieldByColumn(newData, '上市首日收盘价(元)'));
console.log('上市首日开盘价(元):', collectFieldByColumn(newData, '上市首日开盘价(元)'));
console.log('每股摊薄市盈率:', collectFieldByColumn(newData, '每股摊薄市盈率'));
console.log('每股加权市盈率:', collectFieldByColumn(newData, '每股加权市盈率'));
console.log('主承销商:', collectFieldByColumn(newData, '主承销商'));
console.log('保荐人:', collectFieldByColumn(newData, '保荐人'));