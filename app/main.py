from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from fastapi.responses import ORJSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.openapi.docs import get_swagger_ui_html

from app.core.config import get_settings
from app.core.logging import configure_logging
from app.core.router_registry import RouterRegistry
from app.core.service_locator import ServiceLocator

try:
	from swagger_ui_bundle import swagger_ui_3_path  # type: ignore
except Exception:  # pragma: no cover
	swagger_ui_3_path = None  # fallback


def create_app() -> FastAPI:
	settings = get_settings()
	configure_logging(settings.LOG_LEVEL)

	api_description = (
		"# TDX 量化交易系统 API\n\n"
		"高性能量化交易系统，提供完整的因子计算、回测、优化和风险管理功能。\n\n"
		"## 🚀 系统概述\n\n"
		"TDX 量化交易系统是一个基于 Python 和 FastAPI 构建的高性能量化交易平台，集成了：\n\n"
		"### 📊 核心功能模块\n"
		"- **市场数据服务**: 实时行情、K线数据、分时数据获取\n"
		"- **因子计算引擎**: 101个 Alpha 因子优化版本，支持 GPU 加速\n"
		"- **回测分析系统**: 多因子回测、性能分析、风险评估\n"
		"- **风险管理模块**: 因子风险监控、VaR计算、风险平价模型\n"
		"- **机器学习集成**: 智能因子发现、自适应模型、特征选择\n"
		"- **分布式计算**: 集群计算、负载均衡、任务调度\n\n"
	)

	# 使用服务定位器创建缓存实例，避免直接依赖具体实现
	cache = ServiceLocator.create_cache(
		cache_type=settings.CACHE_BACKEND.lower(),
		redis_url=settings.REDIS_URL,
		key_prefix=settings.REDIS_PREFIX,
		default_ttl_seconds=settings.DEFAULT_CACHE_TTL_SECONDS,
	)

	# 使用服务定位器创建 Provider 实例，避免直接依赖具体实现
	# 从配置读取参数，传递给 Provider（装配层读取配置是合理的）
	provider = ServiceLocator.create_market_provider(
		provider_type="pytdx",
		max_workers=settings.PYTDX_MAX_WORKERS,
		timeout_seconds=int(settings.PYTDX_TIMEOUT_SECONDS),
		preferred_servers=settings.TDX_PREFERRED_SERVERS,
		auto_switch_on_empty_quotes=settings.TDX_AUTO_SWITCH_ON_EMPTY_QUOTES,
		auto_switch_on_empty_list=settings.TDX_AUTO_SWITCH_ON_EMPTY_LIST,
		max_switch_tries=settings.TDX_MAX_SWITCH_TRIES,
	)
	akshare_provider = ServiceLocator.create_alt_provider(provider_type="akshare")

	app = FastAPI(
		default_response_class=ORJSONResponse,
		title="TDX Quant Trading System",
		description=api_description,
		version="0.1.0",
		terms_of_service="https://example.com/terms",
		contact={
			"name": "Quant Team", 
			"email": "quant@example.com",
			"url": "https://github.com/example/tdx-trading-system"
		},
		license_info={
			"name": "MIT",
			"url": "https://opensource.org/licenses/MIT"
		},
		# 禁用默认的 docs/redoc（默认会引用 CDN）
		docs_url=None,
		redoc_url=None,
				openapi_tags=[
			# 数据服务层
			{"name": "market", "description": "📊 市场数据服务 - 提供股票、指数、ETF的实时行情、K线数据、分时数据等市场数据服务"},
			{"name": "stock", "description": "📈 股票数据服务 - 提供股票的行情数据、基本信息、财务数据等服务"},
			{"name": "cb", "description": "📈 可转债数据服务 - 提供可转债的行情数据、基本信息、条款查询等服务"},
			{"name": "etf", "description": "📊 ETF基金数据服务 - 提供ETF基金的行情数据、成分股信息、净值查询等服务"},
			{"name": "toolbox", "description": "🔧 工具箱服务 - 提供交易日历、市场状态、统计工具等辅助功能"},
			{"name": "model", "description": "🧮 因子模型服务 - 提供因子注册、信息查询、计算入口等模型管理功能"},
			{"name": "system", "description": "⚙️ 系统管理服务 - 提供系统状态监控、配置管理、健康检查等功能"},
			
			# 因子计算层
			{"name": "factor-database", "description": "🗄️ 因子数据库服务 - 提供因子值的存储、查询、更新、清理等数据管理功能"},
			{"name": "factor-quality", "description": "📊 因子质量评估服务 - 提供IC/RankIC、稳定性、换手率等因子质量指标计算"},
			{"name": "factor-risk", "description": "⚠️ 因子风险控制服务 - 提供风险策略配置、风险评估、历史风险数据分析"},
			{"name": "performance", "description": "📈 性能监控服务 - 提供系统性能指标、缓存统计、操作耗时分析等功能"},
			
			# 智能分析层
			{"name": "ml-discovery", "description": "🤖 机器学习因子发现服务 - 提供PCA/SVD降维、特征重要性分析、潜在因子发现"},
			{"name": "factor-selection", "description": "🎯 智能因子选择服务 - 提供去冗余、贪心选择、最优子集等因子选择算法"},
			{"name": "adaptive-model", "description": "🔄 自适应因子模型服务 - 提供基于市场环境的动态权重调整和模型更新"},
			{"name": "intelligent-discovery", "description": "🧠 智能因子发现系统 - 提供自动化因子发现、筛选和评估的一体化流程"},
			
			# 策略执行层
			{"name": "strategy", "description": "📋 策略管理服务 - 提供策略创建、执行、监控、回测等策略生命周期管理"},
			{"name": "factor-signal", "description": "📡 因子信号生成服务 - 提供基于因子的信号配置、生成和分发功能"},
			{"name": "factor-portfolio-strategy", "description": " 因子组合策略服务 - 提供组合构建、再平衡、仓位限制等组合管理功能"},
			{"name": "multi-factor-optimizer", "description": "⚡ 多因子模型优化服务 - 提供IC预期收益计算、风险约束下的权重优化"},
			
			# 风险管理层
			{"name": "factor-correlation", "description": "🔗 因子相关性分析服务 - 提供相关系数计算、滚动相关性分析、相关矩阵构建"},
			{"name": "performance-attribution", "description": "📊 绩效归因分析服务 - 提供组合表现归因、因子贡献分析、Brinson分解"},
			{"name": "factor-risk-parity", "description": "⚖️ 因子风险平价服务 - 提供等风险贡献组合构建和风险平价策略"},
			{"name": "cross-market-arbitrage", "description": "🌐 跨市场套利服务 - 提供跨市场标准化、套利机会识别、套利信号生成"},
			
			# 系统支撑层
			{"name": "gpu-accelerator", "description": "🚀 GPU加速计算服务 - 提供GPU设备信息、加速状态监控、性能基准测试"},
			{"name": "streaming", "description": "🌊 实时流式计算服务 - 提供主题管理、消息发布/订阅、实时数据处理"},
			{"name": "multi-market", "description": "🌍 多市场适配器服务 - 提供市场检测、代码标准化、时区转换等功能"},
			{"name": "errors", "description": "🚨 错误处理监控服务 - 提供错误日志记录、错误统计分析、诊断信息"},
			{"name": "factor-microstructure", "description": "🔬 微观结构分析服务 - 提供流动性分析、价差研究、市场冲击因子影响分析"},
			{"name": "factor-time-series-forecast", "description": "📈 因子时序预测服务 - 提供AR(1)、EWMA、季节性模型等时序预测功能"}
		],
	)

	# Attach dependencies to app state for DI in routers
	app.state.settings = settings
	app.state.cache = cache
	app.state.provider = provider
	app.state.akshare_provider = akshare_provider

	# 添加CORS中间件
	app.add_middleware(
		CORSMiddleware,
		allow_origins=[
			"http://127.0.0.1:5173",  # 前端开发服务器
			"http://localhost:5173",   # 前端开发服务器
			"http://127.0.0.1:3000",  # 其他可能的端口
			"http://localhost:3000",   # 其他可能的端口
		],
		allow_credentials=True,
		allow_methods=["*"],
		allow_headers=["*"],
	)

	# 使用路由器注册表动态注册所有路由器，避免硬编码依赖
	RouterRegistry.register_all_routers(app, skip_errors=False)

	# 本地挂载 Swagger UI 静态资源，避免 CDN 依赖
	if swagger_ui_3_path:
		app.mount("/swaggerui", StaticFiles(directory=swagger_ui_3_path), name="swagger_ui")

	# 自定义 /docs （使用本地资源）
	@app.get("/docs", include_in_schema=False)
	def custom_swagger_ui():
		return get_swagger_ui_html(
			openapi_url=app.openapi_url,
			title=f"{app.title} - Swagger UI",
			swagger_js_url="/swaggerui/swagger-ui-bundle.js" if swagger_ui_3_path else None,
			swagger_css_url="/swaggerui/swagger-ui.css" if swagger_ui_3_path else None,
		)

	@app.get("/api/docs", include_in_schema=False)
	def custom_swagger_ui_alias():
		return get_swagger_ui_html(
			openapi_url=app.openapi_url,
			title=f"{app.title} - Swagger UI",
			swagger_js_url="/swaggerui/swagger-ui-bundle.js" if swagger_ui_3_path else None,
			swagger_css_url="/swaggerui/swagger-ui.css" if swagger_ui_3_path else None,
		)

	# 忽略 Chrome DevTools 探针，返回空 JSON 避免 404 日志
	@app.get("/.well-known/appspecific/com.chrome.devtools.json", include_in_schema=False)
	def chrome_devtools_probe():
		return ORJSONResponse(content={})

	return app


# 创建应用实例
app = create_app()

# 自定义 OpenAPI 生成以规范文档结构与描述
def custom_openapi():
	if hasattr(app, "openapi_schema") and app.openapi_schema:
		return app.openapi_schema

	schema = get_openapi(
		title=app.title,
		version=app.version,
		description=app.description,
		routes=app.routes,
	)

	# 清理和规范化标签
	clean_tags = []
	seen_tags = set()
	
	# 定义标准标签映射
	standard_tags = {
		"market": "📊 市场数据服务",
		"stock": "📈 股票数据服务",
		"cb": "📈 可转债数据服务", 
		"etf": "📊 ETF基金数据服务",
		"toolbox": "🔧 工具箱服务",
		"model": "🧮 因子模型服务",
		"system": "⚙️ 系统管理服务",
		"factor-database": "🗄️ 因子数据库服务",
		"factor-quality": "📊 因子质量评估服务",
		"factor-risk": "⚠️ 因子风险控制服务",
		"performance": "📈 性能监控服务",
		"ml-discovery": "🤖 机器学习因子发现服务",
		"factor-selection": "🎯 智能因子选择服务",
		"adaptive-model": "🔄 自适应因子模型服务",
		"intelligent-discovery": "🧠 智能因子发现系统",
		"strategy": "📋 策略管理服务",
		"factor-signal": "📡 因子信号生成服务",
		"factor-portfolio-strategy": "💼 因子组合策略服务",
		"multi-factor-optimizer": "⚡ 多因子模型优化服务",
		"factor-correlation": "🔗 因子相关性分析服务",
		"performance-attribution": "📊 绩效归因分析服务",
		"factor-risk-parity": "⚖️ 因子风险平价服务",
		"cross-market-arbitrage": "🌐 跨市场套利服务",
		"gpu-accelerator": "🚀 GPU加速计算服务",
		"streaming": "🌊 实时流式计算服务",
		"multi-market": "🌍 多市场适配器服务",
		"errors": "🚨 错误处理监控服务",
		"factor-microstructure": "🔬 微观结构分析服务",
		"factor-time-series-forecast": "📈 因子时序预测服务"
	}
	
	# 创建清理后的标签列表
	for tag_name, tag_desc in standard_tags.items():
		if tag_name not in seen_tags:
			clean_tags.append({
				"name": tag_name,
				"description": tag_desc
			})
			seen_tags.add(tag_name)
	
	# 替换schema中的tags
	schema["tags"] = clean_tags

	app.openapi_schema = schema
	return app.openapi_schema


app.openapi = custom_openapi
