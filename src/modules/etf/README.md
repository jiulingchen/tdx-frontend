# ETF数据服务说明

## 数据接口说明

### Quote接口 (`/api/etf/quote`)
- **用途**: 获取ETF实时报价数据
- **返回数据**: 单个报价对象（Quote类型）
- **关键字段**:
  - `last` / `lastPrice`: 当前最新成交价（实时价格）
  - `pre_close` / `prevClose`: 昨收价
  - `open`: 今日开盘价
  - `high`: 今日最高价
  - `low`: 今日最低价
  - `volume`: 今日成交量
  - `amount` / `turnover`: 今日成交额
  - `timestamp`: 更新时间

### Realtime-bars接口 (`/api/etf/bars` 或 `/api/etf/sse/realtime-bars`)
- **用途**: 获取ETF K线数据（历史K线 + 实时更新的最新K线）
- **返回数据**: K线数据数组（Bar[]类型）
- **关键字段**:
  - `close`: K线收盘价（某个时间段的收盘价）
  - `open`: K线开盘价
  - `high`: K线最高价
  - `low`: K线最低价
  - `volume`: K线成交量
  - `amount`: K线成交额
  - `time`: K线时间

## 数据差异说明

### 为什么Quote的OHLC数据和Realtime-bars的OHLC数据可能不一致？

**关键差异**：
- **Quote接口**的`open`、`high`、`low`是**当日**的数据（无论查看什么K线周期）
- **Realtime-bars接口**的`open`、`high`、`low`、`close`是**当前K线周期**的数据

#### 1. 查看日K线（category='day'）时

**Quote数据**:
- `open`: 10.10（今日开盘价）
- `high`: 10.60（今日最高价）
- `low`: 10.05（今日最低价）
- `last`: 10.50（当前实时成交价）

**Realtime-bars数据**（日K线）:
- 最新bar的`open`: 10.10（今日开盘价）
- 最新bar的`high`: 10.60（今日最高价）
- 最新bar的`low`: 10.05（今日最低价）
- 最新bar的`close`: 10.50（今日当前收盘价，会实时更新）

**结论**: 在日K线场景下，Quote和Realtime-bars的open/high/low应该是一致的（都是当日数据），`last`和`close`也应该一致（都是当前价格）。

#### 2. 查看分钟K线（category='1m'或'5m'等）时

**Quote数据**:
- `open`: 10.10（**今日**开盘价）
- `high`: 10.60（**今日**最高价）
- `low`: 10.05（**今日**最低价）
- `last`: 10.50（当前实时成交价）

**Realtime-bars数据**（1分钟K线）:
- 最新bar的`open`: 10.48（**当前1分钟周期**的开盘价）
- 最新bar的`high`: 10.52（**当前1分钟周期**的最高价）
- 最新bar的`low`: 10.47（**当前1分钟周期**的最低价）
- 最新bar的`close`: 10.50（**当前1分钟周期**的收盘价）

**结论**: 在分钟K线场景下，Quote和Realtime-bars的open/high/low**不一致**！
- Quote的open/high/low是**当日**的数据
- Realtime-bars的open/high/low是**当前分钟周期**的数据

#### 3. 数据语义不同

- **Quote的open/high/low**: 表示**当日**的开盘价、最高价、最低价
- **Realtime-bars的open/high/low/close**: 表示**某个K线周期**（如1分钟、5分钟、日线等）的开盘价、最高价、最低价、收盘价

#### 4. 数据来源可能不同

- Quote数据来自实时行情数据源
- Realtime-bars数据来自K线历史数据源
- 两个数据源可能更新频率不同，导致数据不一致

### 详细示例场景

#### 场景1: 查看日K线（category='day'）

假设现在是2024-01-15 14:30（盘中时间）：

**Quote数据**:
- `open`: 10.10（今日开盘价）
- `high`: 10.60（今日最高价）
- `low`: 10.05（今日最低价）
- `last`: 10.50（当前实时成交价）
- `pre_close`: 10.00（昨日收盘价）

**Realtime-bars数据**（日K线）:
- 最新bar的`open`: 10.10（今日开盘价）✅ 一致
- 最新bar的`high`: 10.60（今日最高价）✅ 一致
- 最新bar的`low`: 10.05（今日最低价）✅ 一致
- 最新bar的`close`: 10.50（今日当前收盘价，会实时更新）✅ 一致
- 最新bar的`time`: "2024-01-15"

**结论**: 在日K线场景下，Quote和Realtime-bars的OHLC数据应该是一致的。

#### 场景2: 查看1分钟K线（category='1m'）

假设现在是2024-01-15 14:30（盘中时间），当前1分钟周期是14:30-14:31：

**Quote数据**:
- `open`: 10.10（**今日**开盘价）
- `high`: 10.60（**今日**最高价）
- `low`: 10.05（**今日**最低价）
- `last`: 10.50（当前实时成交价）

**Realtime-bars数据**（1分钟K线）:
- 最新bar的`open`: 10.48（**14:30-14:31这个1分钟周期**的开盘价）❌ 不一致
- 最新bar的`high`: 10.52（**14:30-14:31这个1分钟周期**的最高价）❌ 不一致
- 最新bar的`low`: 10.47（**14:30-14:31这个1分钟周期**的最低价）❌ 不一致
- 最新bar的`close`: 10.50（**14:30-14:31这个1分钟周期**的收盘价，会实时更新）
- 最新bar的`time`: "2024-01-15 14:30:00"

**结论**: 在分钟K线场景下，Quote和Realtime-bars的open/high/low**不一致**！
- Quote的open/high/low是**当日**的数据
- Realtime-bars的open/high/low是**当前分钟周期**的数据

#### 场景3: 查看历史日K线

如果查看的是**历史日K线**（例如查看2024-01-14的日K线）：
- Quote的`open/high/low`: 10.10/10.60/10.05（**2024-01-15今日**的数据）
- Quote的`last`: 10.50（**2024-01-15当前**实时成交价）
- Realtime-bars最新bar的`open/high/low/close`: 10.00/10.20/9.95/10.00（**2024-01-14**的日K线数据）

**结论**: 查看历史K线时，Quote显示的是当前实时数据，而Realtime-bars显示的是历史K线数据，两者不一致。

## 建议

1. **实时报价显示**: 
   - 使用Quote接口的`last`字段（当前实时成交价）
   - 使用Quote接口的`open/high/low`字段（当日开盘价/最高价/最低价）

2. **K线图表显示**: 
   - 使用Realtime-bars接口的`close`字段（K线周期的收盘价）
   - 使用Realtime-bars接口的`open/high/low`字段（K线周期的开盘价/最高价/最低价）

3. **数据一致性**: 
   - **日K线场景**: Quote和Realtime-bars的OHLC数据应该一致（都是当日数据）
   - **分钟K线场景**: Quote和Realtime-bars的open/high/low不一致是正常的（Quote是当日数据，Realtime-bars是分钟周期数据）
   - **历史K线场景**: Quote显示当前实时数据，Realtime-bars显示历史K线数据，两者不一致是正常的

4. **注意事项**:
   - Quote的open/high/low始终是**当日**的数据，不会因为查看不同的K线周期而改变
   - Realtime-bars的open/high/low/close是**当前K线周期**的数据，会根据category参数（1m、5m、day等）而变化

