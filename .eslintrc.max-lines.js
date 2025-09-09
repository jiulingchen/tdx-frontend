// ESLint配置示例：限制单个文件最大行数
module.exports = {
  "rules": {
    // 限制单个文件最大行数为500行
    "max-lines": ["error", {
      "max": 500,
      "skipBlankLines": true,
      "skipComments": true
    }],
    // 限制函数最大行数
    "max-lines-per-function": ["error", {
      "max": 100,
      "skipBlankLines": true,
      "skipComments": true,
      "IIFEs": true
    }]
  }
};