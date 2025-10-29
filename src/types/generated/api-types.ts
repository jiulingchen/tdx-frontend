// Auto-generated TypeScript types from OpenAPI specification
// Generated on: 2025-10-29T02:31:38.888Z
// Source: http://127.0.0.1:8000/openapi.json

// Schema Types
export namespace Schemas {
  export interface Bar {
    symbol: string
    market: 'SH' | 'SZ'
    category: string
    time: string
    open: number
    high: number
    low: number
    close: number
    volume: number
    amount: number
  }

  export interface BarsResponse {
    symbol: string
    market: 'SH' | 'SZ'
    category: string
    count: number
    bars: Schemas.Bar[]
    name?: any
  }

  export interface ForecastIn {
    series: number[]
    method?: string
    alpha?: number
    period?: number
  }

  export interface HTTPValidationError {
    detail?: Schemas.ValidationError[]
  }

  export interface Quote {
    symbol: string
    market: 'SH' | 'SZ'
    name?: any
    last: number
    open: number
    high: number
    low: number
    pre_close: number
    volume: number
    amount: number
    timestamp: string
  }

  export interface SeriesIn {
    data: Record<string, number[]>
    method?: string
  }

  export interface ValidationError {
    loc: any[]
    msg: string
    type: string
  }

}

// API Client Types
export interface ApiClient {
  get_quote_api_market_quote_get(params?: any): Promise<any>
  get_bars_api_market_bars_get(params?: any): Promise<any>
  get_realtime_bars_api_market_realtime_bars_get(params?: any): Promise<any>
  list_stocks_api_market_list_get(params?: any): Promise<any>
  list_stocks_paged_api_market_list_paged_get(params?: any): Promise<any>
  get_stock_info_api_market_info_get(params?: any): Promise<any>
  get_latest_tips_api_market_latest_tips_get(params?: any): Promise<any>
  get_company_profile_api_market_company_profile_get(params?: any): Promise<any>
  get_financials_api_market_financials_get(params?: any): Promise<any>
  get_shareholders_api_market_shareholders_get(params?: any): Promise<any>
  get_capital_structure_api_market_capital_structure_get(params?: any): Promise<any>
  get_capital_operations_api_market_capital_operations_get(params?: any): Promise<any>
  get_industry_comments_api_market_industry_comments_get(params?: any): Promise<any>
  get_industry_analysis_api_market_industry_analysis_get(params?: any): Promise<any>
  get_company_events_api_market_company_events_get(params?: any): Promise<any>
  get_xdxr_details_api_market_xdxr_get(params?: any): Promise<any>
  get_research_reports_api_market_research_reports_get(params?: any): Promise<any>
  get_business_analysis_api_market_business_analysis_get(params?: any): Promise<any>
  get_main_funds_tracking_api_market_main_funds_tracking_get(params?: any): Promise<any>
  get_dividends_splits_api_market_dividends_splits_get(params?: any): Promise<any>
  get_executive_governance_api_market_executive_governance_get(params?: any): Promise<any>
  get_dragon_tiger_list_api_market_dragon_tiger_list_get(params?: any): Promise<any>
  get_related_stocks_api_market_related_stocks_get(params?: any): Promise<any>
  get_funds_flow_api_market_funds_flow_get(params?: any): Promise<any>
  get_transactions_api_market_transactions_get(params?: any): Promise<any>
  get_transactions_history_api_market_transactions_history_get(params?: any): Promise<any>
  get_ticks_alias_api_market_ticks_get(params?: any): Promise<any>
  get_ticks_history_alias_api_market_ticks_history_get(params?: any): Promise<any>
  get_tape_anomalies_api_market_tape_anomalies_get(params?: any): Promise<any>
  get_trader_must_read_api_market_must_read_get(params?: any): Promise<any>
  get_chip_distribution_api_market_chip_distribution_get(params?: any): Promise<any>
  get_quotes_batch_api_market_quotes_get(params?: any): Promise<any>
  get_index_bars_api_market_index_bars_get(params?: any): Promise<any>
  get_time_sharing_api_market_time_sharing_get(params?: any): Promise<any>
  get_time_sharing_history_api_market_time_sharing_history_get(params?: any): Promise<any>
  get_realtime_bars_websocket_info_api_market_realtime_bars_ws_info_get(params?: any): Promise<any>
  list_convertible_bonds_api_cb_list_get(params?: any): Promise<any>
  list_convertible_bonds_paged_api_cb_list_paged_get(params?: any): Promise<any>
  get_quote_api_cb_quote_get(params?: any): Promise<any>
  get_quotes_batch_unified_api_cb_quotes_get(params?: any): Promise<any>
  get_bars_api_cb_bars_get(params?: any): Promise<any>
  get_cb_info_api_cb_info_get(params?: any): Promise<any>
  get_realtime_bars_api_cb_realtime_bars_get(params?: any): Promise<any>
  get_realtime_bars_websocket_info_api_cb_realtime_bars_ws_info_get(params?: any): Promise<any>
  list_etfs_api_etf_list_get(params?: any): Promise<any>
  get_quote_api_etf_quote_get(params?: any): Promise<any>
  get_bars_api_etf_bars_get(params?: any): Promise<any>
  get_etf_info_api_etf_info_get(params?: any): Promise<any>
  get_trading_calendar_api_toolbox_trading_calendar_get(params?: any): Promise<any>
  get_market_status_api_toolbox_market_status_get(params?: any): Promise<any>
  get_factors_factors_get(params?: any): Promise<any>
  get_models_models_get(params?: any): Promise<any>
  get_docs_docs_get(params?: any): Promise<any>
  get_performance_monitor_monitor_get(params?: any): Promise<any>
  health_check_api_errors_health_get(params?: any): Promise<any>
  get_factor_recommendations_api_factors_recommendations_get(params?: any): Promise<any>
  get_factor_quality_api_factor_quality_quality_get(params?: any): Promise<any>
  get_gpu_status_api_gpu_accelerator_status_get(params?: any): Promise<any>
  get_factors_api_factor_database_factors_get(params?: any): Promise<any>
  get_factor_risk_api_factor_risk_risk_get(params?: any): Promise<any>
  get_streaming_status_api_streaming_status_get(params?: any): Promise<any>
  get_markets_api_multi_market_markets_get(params?: any): Promise<any>
  get_factor_signals_api_factor_signal_signals_get(params?: any): Promise<any>
  get_performance_attribution_api_performance_attribution_attribution_get(params?: any): Promise<any>
  correlation_matrix_api_factor_correlation_matrix_post(params?: any): Promise<any>
  rolling_api_factor_correlation_rolling_post(params?: any): Promise<any>
  top_pairs_api_factor_correlation_top_pairs_post(params?: any): Promise<any>
  methods_api_factor_correlation_methods_get(params?: any): Promise<any>
  discover_factors_api_ml_discovery_discover_get(params?: any): Promise<any>
  select_factors_api_factor_selection_select_get(params?: any): Promise<any>
  get_adaptive_model_api_adaptive_model_model_get(params?: any): Promise<any>
  discover_intelligent_factors_api_intelligent_discovery_discover_get(params?: any): Promise<any>
  get_arbitrage_opportunities_api_cross_market_arbitrage_arbitrage_get(params?: any): Promise<any>
  optimize_factors_api_multi_factor_optimizer_optimize_get(params?: any): Promise<any>
  get_portfolio_strategy_api_factor_portfolio_strategy_strategy_get(params?: any): Promise<any>
  get_risk_parity_api_factor_risk_parity_parity_get(params?: any): Promise<any>
  forecast_api_factor_time_series_forecast_forecast_post(params?: any): Promise<any>
  methods_api_factor_time_series_forecast_methods_get(params?: any): Promise<any>
  get_microstructure_api_factor_microstructure_microstructure_get(params?: any): Promise<any>
  get_strategies_api_strategy_strategies_get(params?: any): Promise<any>
  health_check_health_get(params?: any): Promise<any>
  root__get(params?: any): Promise<any>
}

// Request/Response Types
export namespace Requests {
  export interface Correlation_matrix_api_factor_correlation_matrix_postRequest {
  }

  export interface Rolling_api_factor_correlation_rolling_postRequest {
  }

  export interface Top_pairs_api_factor_correlation_top_pairs_postRequest {
  }

  export interface Forecast_api_factor_time_series_forecast_forecast_postRequest {
  }

}

export namespace Responses {
  export interface Get_quote_api_market_quote_getResponse {
  }

  export interface Get_bars_api_market_bars_getResponse {
  }

  export interface Get_realtime_bars_api_market_realtime_bars_getResponse {
  }

  export interface List_stocks_api_market_list_getResponse {
  }

  export interface List_stocks_paged_api_market_list_paged_getResponse {
  }

  export interface Get_stock_info_api_market_info_getResponse {
  }

  export interface Get_latest_tips_api_market_latest_tips_getResponse {
  }

  export interface Get_company_profile_api_market_company_profile_getResponse {
  }

  export interface Get_financials_api_market_financials_getResponse {
  }

  export interface Get_shareholders_api_market_shareholders_getResponse {
  }

  export interface Get_capital_structure_api_market_capital_structure_getResponse {
  }

  export interface Get_capital_operations_api_market_capital_operations_getResponse {
  }

  export interface Get_industry_comments_api_market_industry_comments_getResponse {
  }

  export interface Get_industry_analysis_api_market_industry_analysis_getResponse {
  }

  export interface Get_company_events_api_market_company_events_getResponse {
  }

  export interface Get_xdxr_details_api_market_xdxr_getResponse {
  }

  export interface Get_research_reports_api_market_research_reports_getResponse {
  }

  export interface Get_business_analysis_api_market_business_analysis_getResponse {
  }

  export interface Get_main_funds_tracking_api_market_main_funds_tracking_getResponse {
  }

  export interface Get_dividends_splits_api_market_dividends_splits_getResponse {
  }

  export interface Get_executive_governance_api_market_executive_governance_getResponse {
  }

  export interface Get_dragon_tiger_list_api_market_dragon_tiger_list_getResponse {
  }

  export interface Get_related_stocks_api_market_related_stocks_getResponse {
  }

  export interface Get_funds_flow_api_market_funds_flow_getResponse {
  }

  export interface Get_transactions_api_market_transactions_getResponse {
  }

  export interface Get_transactions_history_api_market_transactions_history_getResponse {
  }

  export interface Get_ticks_alias_api_market_ticks_getResponse {
  }

  export interface Get_ticks_history_alias_api_market_ticks_history_getResponse {
  }

  export interface Get_tape_anomalies_api_market_tape_anomalies_getResponse {
  }

  export interface Get_trader_must_read_api_market_must_read_getResponse {
  }

  export interface Get_chip_distribution_api_market_chip_distribution_getResponse {
  }

  export interface Get_quotes_batch_api_market_quotes_getResponse {
  }

  export interface Get_index_bars_api_market_index_bars_getResponse {
  }

  export interface Get_time_sharing_api_market_time_sharing_getResponse {
  }

  export interface Get_time_sharing_history_api_market_time_sharing_history_getResponse {
  }

  export interface Get_realtime_bars_websocket_info_api_market_realtime_bars_ws_info_getResponse {
  }

  export interface List_convertible_bonds_api_cb_list_getResponse {
  }

  export interface List_convertible_bonds_paged_api_cb_list_paged_getResponse {
  }

  export interface Get_quote_api_cb_quote_getResponse {
  }

  export interface Get_quotes_batch_unified_api_cb_quotes_getResponse {
  }

  export interface Get_bars_api_cb_bars_getResponse {
  }

  export interface Get_cb_info_api_cb_info_getResponse {
  }

  export interface Get_realtime_bars_api_cb_realtime_bars_getResponse {
  }

  export interface Get_realtime_bars_websocket_info_api_cb_realtime_bars_ws_info_getResponse {
  }

  export interface List_etfs_api_etf_list_getResponse {
  }

  export interface Get_quote_api_etf_quote_getResponse {
  }

  export interface Get_bars_api_etf_bars_getResponse {
  }

  export interface Get_etf_info_api_etf_info_getResponse {
  }

  export interface Get_trading_calendar_api_toolbox_trading_calendar_getResponse {
  }

  export interface Get_market_status_api_toolbox_market_status_getResponse {
  }

  export interface Get_factors_factors_getResponse {
  }

  export interface Get_models_models_getResponse {
  }

  export interface Get_docs_docs_getResponse {
  }

  export interface Get_performance_monitor_monitor_getResponse {
  }

  export interface Health_check_api_errors_health_getResponse {
  }

  export interface Get_factor_recommendations_api_factors_recommendations_getResponse {
  }

  export interface Get_factor_quality_api_factor_quality_quality_getResponse {
  }

  export interface Get_gpu_status_api_gpu_accelerator_status_getResponse {
  }

  export interface Get_factors_api_factor_database_factors_getResponse {
  }

  export interface Get_factor_risk_api_factor_risk_risk_getResponse {
  }

  export interface Get_streaming_status_api_streaming_status_getResponse {
  }

  export interface Get_markets_api_multi_market_markets_getResponse {
  }

  export interface Get_factor_signals_api_factor_signal_signals_getResponse {
  }

  export interface Get_performance_attribution_api_performance_attribution_attribution_getResponse {
  }

  export interface Correlation_matrix_api_factor_correlation_matrix_postResponse {
  }

  export interface Rolling_api_factor_correlation_rolling_postResponse {
  }

  export interface Top_pairs_api_factor_correlation_top_pairs_postResponse {
  }

  export interface Methods_api_factor_correlation_methods_getResponse {
  }

  export interface Discover_factors_api_ml_discovery_discover_getResponse {
  }

  export interface Select_factors_api_factor_selection_select_getResponse {
  }

  export interface Get_adaptive_model_api_adaptive_model_model_getResponse {
  }

  export interface Discover_intelligent_factors_api_intelligent_discovery_discover_getResponse {
  }

  export interface Get_arbitrage_opportunities_api_cross_market_arbitrage_arbitrage_getResponse {
  }

  export interface Optimize_factors_api_multi_factor_optimizer_optimize_getResponse {
  }

  export interface Get_portfolio_strategy_api_factor_portfolio_strategy_strategy_getResponse {
  }

  export interface Get_risk_parity_api_factor_risk_parity_parity_getResponse {
  }

  export interface Forecast_api_factor_time_series_forecast_forecast_postResponse {
  }

  export interface Methods_api_factor_time_series_forecast_methods_getResponse {
  }

  export interface Get_microstructure_api_factor_microstructure_microstructure_getResponse {
  }

  export interface Get_strategies_api_strategy_strategies_getResponse {
  }

  export interface Health_check_health_getResponse {
  }

  export interface Root__getResponse {
  }

}

// Export all types
export * from "./api-types"
