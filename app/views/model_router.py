from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional, Literal

from fastapi import APIRouter, Depends, HTTPException, status, Request, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, field_validator, ConfigDict, AliasChoices

from app.viewmodels.market_vm import MarketViewModel
from app.core.factor_classifier import FactorClassifier
from app.factors.registry import list_supported_factors
from app.config.factor_profiles import create_factor_profiles, get_alpha_factor_model_categories


logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/model", tags=["model"])

# 打印当前路由器已注册路径，辅助诊断是否成功加载
logging.getLogger(__name__).info(
    "model_router loaded, routes=%s",
    [getattr(r, 'path', None) for r in getattr(router, 'routes', [])]
)

class FactorConstructionRequest(BaseModel):
    factor_name: str = Field(..., alias="factorName", description="因子名称，例如 alpha101")
    parameters: Dict[str, Any] = Field(default_factory=dict, description="因子构造参数")
    normalization: Optional[str] = Field(
        default=None,
        description="标准化方式，可选值：zscore、minmax、rank、robust、none"
    )
    symbols: Optional[List[str]] = Field(
        default=None,
        description="可选，指定要参与构造的标的代码列表"
    )
    start_date: Optional[str] = Field(default=None, alias="startDate", description="可选，起始日期")
    end_date: Optional[str] = Field(default=None, alias="endDate", description="可选，结束日期")

    # Pydantic v2
    model_config = ConfigDict(populate_by_name=True, extra="allow")

    @field_validator("normalization")
    @classmethod
    def validate_normalization(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return value
        normalized = value.lower()
        allowed = {"zscore", "minmax", "rank", "robust", "none"}
        if normalized not in allowed:
            raise ValueError(f"不支持的标准化方式: {value}")
        return normalized


class FactorStandardizationRequest(BaseModel):
    factor_name: str = Field(..., alias="factorName", description="因子名称，例如 alpha101")
    method: str = Field(..., description="标准化方法，可选值：zscore、minmax、rank、robust")
    group_by: Optional[List[str]] = Field(
        default=None,
        alias="groupBy",
        description="可选，分组标准化，如按行业、市值等"
    )
    time_window: Optional[int] = Field(
        default=None,
        alias="timeWindow",
        description="可选，滚动窗口大小"
    )
    params: Optional[Dict[str, Any]] = Field(
        default_factory=dict,
        description="可选，标准化方法的额外参数"
    )

    # Pydantic v2
    model_config = ConfigDict(populate_by_name=True)

    @field_validator("method")
    @classmethod
    def validate_method(cls, value: str) -> str:
        normalized = value.lower()
        allowed = {"zscore", "minmax", "rank", "robust"}
        if normalized not in allowed:
            raise ValueError(f"不支持的标准化方法: {value}，可选值：zscore、minmax、rank、robust")
        return normalized


@router.post(
    "/factors/{factor_name}/standardize",
    summary="标准化因子",
    description="对指定因子进行标准化，返回标准化后的因子名称及示例数据。当前实现主要用于前端联调。",
)
async def standardize_factor(
    factor_name: str,
    config: FactorStandardizationRequest,
) -> JSONResponse:
    name = (factor_name or "").strip()
    if not name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="因子名称不能为空")

    standardized_name = f"{name}_std_{config.method}"

    payload: Dict[str, Any] = {
        "factorName": name,
        "standardizedFactorName": standardized_name,
        "method": config.method,
        "params": config.params,
        "data": [],  # 预留：未来可返回样例标准化数据
        "statistics": {
            "message": "标准化请求已接收，当前返回示例结果。后端可在未来接入实际数据管道。",
            "requestedAt": datetime.now(timezone.utc).isoformat(),
        },
        "status": "accepted",
    }

    return JSONResponse(content=payload)


def _parse_query_value(value: str) -> Any:
    """尝试将查询参数转换为更合适的类型。"""
    if value is None:
        return None

    lowered = value.lower()
    if lowered in {"true", "false"}:
        return lowered == "true"

    try:
        if "." in value:
            return float(value)
        return int(value)
    except ValueError:
        return value


@router.get(
    "/compute",
    summary="计算因子值",
    description="根据提供的参数计算指定因子的值。当前实现主要用于前端联调，返回示例数据或通过数据提供商计算的结果。"
)
async def compute_factor_values(
    request: Request,
    factor_name: str = Query(..., alias="factor_name", description="因子名称，例如 alpha1"),
    symbols: Optional[str] = Query(
        None,
        description="逗号分隔的标的代码列表，例如 000001.SZ,000002.SZ"
    ),
    market: str = Query("CN", description="市场代码，例如 CN、US"),
    category: str = Query("day", description="K线类别，例如 day、1m、5m"),
    period: int = Query(20, ge=1, le=500, description="计算周期"),
    limit: int = Query(120, ge=1, le=2000, description="获取K线数据条数"),
    start_date: Optional[str] = Query(None, alias="start_date", description="可选，起始日期"),
    end_date: Optional[str] = Query(None, alias="end_date", description="可选，结束日期"),
    vm: MarketViewModel = Depends(get_vm)
) -> JSONResponse:
    factor_key = (factor_name or "").strip().lower()
    if not factor_key:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="因子名称不能为空")

    symbol_list: List[str] = []
    if symbols:
        symbol_list = [
            sym.strip()
            for sym in symbols.split(",")
            if sym and sym.strip()
        ]
    if not symbol_list:
        symbol_list = ["000001.SZ"]

    if limit < period:
        limit = period

    known_keys = {
        "factor_name",
        "symbols",
        "market",
        "category",
        "period",
        "limit",
        "start_date",
        "end_date",
    }

    extra_params: Dict[str, Any] = {}
    for key, value in request.query_params.multi_items():
        if key not in known_keys:
            extra_params[key] = _parse_query_value(value)

    computed_values: List[Dict[str, Any]] = []
    status_text = "completed"
    now_iso = datetime.now(timezone.utc).isoformat()

    try:
        results = await vm.compute_factors(
            symbols=symbol_list,
            factor=factor_key,
            market=market.upper(),
            category=category,
            period=period,
            limit=limit,
            extra_params=extra_params or None,
        )

        for item in results or []:
            computed_values.append(
                {
                    "symbol": item.get("symbol"),
                    "value": item.get("value"),
                    "date": now_iso,
                    "computedAt": now_iso,
                }
            )
    except Exception as exc:  # pragma: no cover
        logger.warning("因子计算失败，返回示例数据: %s", exc)
        status_text = "mock"
        for symbol in symbol_list:
            computed_values.append(
                {
                    "symbol": symbol,
                    "value": None,
                    "date": now_iso,
                    "computedAt": now_iso,
                    "message": "当前返回示例数据，后端可接入真实计算逻辑。",
                }
            )

    response_payload: Dict[str, Any] = {
        "factorName": factor_key,
        "symbols": symbol_list,
        "market": market,
        "category": category,
        "period": period,
        "limit": limit,
        "startDate": start_date,
        "endDate": end_date,
        "parameters": extra_params,
        "status": status_text,
        "values": computed_values,
        "requestedAt": now_iso,
    }

    return JSONResponse(content=response_payload)


# --- Backtest API ---
from typing import Literal

class FactorBacktestRequest(BaseModel):
    # 单因子与多因子兼容：允许 factorName/factor_name 或 factors
    factor_name: Optional[str] = Field(
        default=None,
        validation_alias=AliasChoices("factorName", "factor_name"),
        description="因子名称（单因子模式），例如 alpha1"
    )
    factors: Optional[List[str]] = Field(
        default=None,
        description="多因子模式下的因子列表"
    )
    parameters: Dict[str, Any] = Field(default_factory=dict, description="因子参数，可选")
    start_date: str = Field(
        ...,
        validation_alias=AliasChoices("startDate", "start_date"),
        description="回测起始日期，YYYY-MM-DD"
    )
    end_date: str = Field(
        ...,
        validation_alias=AliasChoices("endDate", "end_date"),
        description="回测结束日期，YYYY-MM-DD"
    )
    universe: Optional[List[str]] = Field(default=None, description="标的池，代码列表，可选")
    rebalance_period: Optional[Literal['daily','weekly','monthly']] = Field(
        default='monthly',
        validation_alias=AliasChoices("rebalancePeriod", "rebalance_frequency"),
        description="调仓频率"
    )
    long_short: Optional[bool] = Field(default=False, validation_alias=AliasChoices("longShort", "long_short"), description="是否多空")
    # 兼容多因子扩展参数
    mode: Optional[Literal['single_factor', 'multi_factor']] = Field(default='single_factor', description="运行模式")
    transaction_cost: Optional[float] = Field(default=None, description="交易成本（单位比例）")
    risk_free_rate: Optional[float] = Field(default=None, description="无风险利率（单位比例）")
    optimization_objective: Optional[str] = Field(default=None, description="多因子优化目标，如 max_sharpe")
    lookback_window: Optional[int] = Field(default=None, description="回溯窗口期，例如 252")
    use_quality_scores: Optional[bool] = Field(default=None, description="是否使用质量评分")

    model_config = ConfigDict(populate_by_name=True)


@router.post(
    "/factors/backtest",
    summary="因子回测",
    description="根据因子与时间区间执行占位回测逻辑，返回与前端联调所需的数据结构。"
)
async def run_factor_backtest(
    payload: FactorBacktestRequest,
    vm: MarketViewModel = Depends(get_vm)
) -> JSONResponse:
    # 兼容：若为多因子请求且未提供单个因子名，则回退为拼接名或取首因子用于占位返回
    resolved_factor_name = (payload.factor_name or '').strip()
    if not resolved_factor_name:
        if payload.factors and len(payload.factors) > 0:
            # 用逗号拼接展示，或用于占位计算
            resolved_factor_name = ",".join([f.strip() for f in payload.factors if f and f.strip()])
        if not resolved_factor_name:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="因子名称不能为空（单因子 factorName 或多因子 factors 至少提供其一）")

    # 解析日期
    try:
        start_dt = datetime.fromisoformat(payload.start_date)
        end_dt = datetime.fromisoformat(payload.end_date)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="起止日期格式应为 YYYY-MM-DD")
    if end_dt <= start_dt:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="结束日期必须晚于起始日期")

    # 生成占位曲线（最多采样 60 个点）
    total_days = max(1, (end_dt - start_dt).days + 1)
    step = max(1, total_days // 60)

    equity_curve: List[Dict[str, Any]] = []
    drawdown_curve: List[Dict[str, Any]] = []
    returns_series: List[Dict[str, Any]] = []

    base = 1.0
    peak = base
    for i in range(0, total_days, step):
        ratio = i / (total_days - 1) if total_days > 1 else 0
        day = start_dt + (end_dt - start_dt) * ratio
        dstr = day.date().isoformat()

        ret = 0.0015 if (i % (5 * step or 1) != 0) else -0.003
        base = max(0.5, base * (1 + ret))
        equity_curve.append({"date": dstr, "value": round(base, 6)})

        peak = max(peak, base)
        dd = (base / peak - 1.0) if peak > 0 else 0.0
        drawdown_curve.append({"date": dstr, "value": round(dd, 6)})

        returns_series.append({"date": dstr, "return": round(ret, 6)})

    total_return = 0.0
    if len(equity_curve) >= 2 and equity_curve[0]["value"] != 0:
        total_return = (equity_curve[-1]["value"] - equity_curve[0]["value"]) / equity_curve[0]["value"]
    annualized_return = total_return
    volatility = 0.15
    sharpe_ratio = annualized_return / (volatility + 1e-9)
    max_drawdown = min((p["value"] for p in drawdown_curve), default=0.0)

    content: Dict[str, Any] = {
        "factorName": resolved_factor_name,
        "startDate": payload.start_date,
        "endDate": payload.end_date,
        # 可选：把多因子/高级配置原样回显，便于前端展示与调试
        "config": {
            "mode": payload.mode,
            "factors": payload.factors,
            "rebalancePeriod": payload.rebalance_period,
            "transactionCost": payload.transaction_cost,
            "riskFreeRate": payload.risk_free_rate,
            "optimizationObjective": payload.optimization_objective,
            "lookbackWindow": payload.lookback_window,
            "useQualityScores": payload.use_quality_scores,
            "longShort": payload.long_short,
            "universe": payload.universe,
            "parameters": payload.parameters or {},
        },
        "metrics": {
            "totalReturn": round(total_return, 6),
            "annualizedReturn": round(annualized_return, 6),
            "sharpeRatio": round(sharpe_ratio, 6),
            "sortinoRatio": None,
            "calmarRatio": None,
            "maxDrawdown": round(abs(max_drawdown), 6),
            "volatility": volatility,
            "winRate": 0.55,
            "ic": 0.03,
            "ir": 0.3,
            "rankIc": 0.028
        },
        "equityCurve": equity_curve,
        "drawdownCurve": drawdown_curve,
        "returns": returns_series
    }

    return JSONResponse(content=content)

# --- Model Evaluate API ---
from pydantic import AliasChoices

class ModelEvaluateRequest(BaseModel):
    model_name: str = Field(
        ..., validation_alias=AliasChoices("model_name", "modelName"), description="模型名称"
    )
    # 可选：历史因子收益序列，用于评估
    factor_returns: Optional[Dict[str, List[float]]] = Field(
        default_factory=dict,
        validation_alias=AliasChoices("factor_returns", "factorReturns"),
        description="因子收益序列，键为因子名，值为收益数组"
    )
    # 可选：评估配置
    config: Optional[Dict[str, Any]] = Field(
        default_factory=dict,
        description="评估配置"
    )
    # 可选：测试区间
    test_start_date: Optional[str] = Field(
        default=None, validation_alias=AliasChoices("test_start_date", "testStartDate"), description="测试开始日期"
    )
    test_end_date: Optional[str] = Field(
        default=None, validation_alias=AliasChoices("test_end_date", "testEndDate"), description="测试结束日期"
    )

    model_config = ConfigDict(populate_by_name=True, extra="allow")


@router.post(
    "/evaluate",
    summary="评估模型",
    description="接收模型名称与可选测试区间，返回占位评估结果以供前端联调"
)
async def evaluate_model(payload: ModelEvaluateRequest) -> JSONResponse:
    name = (payload.model_name or "").strip()
    if not name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="model_name 不能为空")

    # 组装占位评估指标
    result = {
        "modelId": name,
        "modelName": name,
        "config": payload.config or {},
        "factorReturns": payload.factor_returns or {},
        "metrics": {
            "mse": 0.012,
            "rmse": 0.11,
            "mae": 0.085,
            "r2": 0.72,
            "ic": 0.032,
            "ir": 0.28,
            "rankIc": 0.029,
            "turnover": 0.45
        },
        "featureImportance": [
            {"factor": "alpha1", "importance": 0.34},
            {"factor": "alpha2", "importance": 0.22},
            {"factor": "alpha3", "importance": 0.12}
        ],
        "predictions": [
            {"date": "2025-10-31", "predicted": 0.013, "actual": 0.011},
            {"date": "2025-11-01", "predicted": 0.015, "actual": 0.012}
        ],
        "createdAt": datetime.now(timezone.utc).isoformat()
    }

    return JSONResponse(content=result)
