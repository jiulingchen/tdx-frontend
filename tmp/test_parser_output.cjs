const fs = require('fs');

// 模拟解析器输出
const testData = {
  listDate: "1992-03-30",
  firstOpen: "10.00",
  firstClose: "11.00",
  issueVolume: "4150万",
  issuePrice: "3.6000",
  faceValue: "1.0000",
  method: "认购证",
  totalMv: "1.494亿",
  underwriter: "华润深国投信托有限公司"
};

console.log('解析器输出:');
console.log('==================');
for (const [key, value] of Object.entries(testData)) {
  console.log(`${key}: "${value}"`);
}
console.log('==================');

// 模拟IpoInfo组件props
const ipoInfo = testData;

console.log('\nIpoInfo组件props:');
console.log('==================');
console.log('listDate:', ipoInfo.listDate || '-');
console.log('firstOpen:', ipoInfo.firstOpen || '-');
console.log('firstClose:', ipoInfo.firstClose || '-');
console.log('issueVolume:', ipoInfo.issueVolume || '-');
console.log('issuePrice:', ipoInfo.issuePrice || '-');
console.log('faceValue:', ipoInfo.faceValue || '-');
console.log('method:', ipoInfo.method || '-');
console.log('totalMv:', ipoInfo.totalMv || '-');
console.log('underwriter:', ipoInfo.underwriter || '-');
console.log('==================');