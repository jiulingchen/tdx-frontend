// Auto-generated TypeScript types from OpenAPI specification
// Generated on: 2025-08-29T06:09:18.241Z
// Source: http://127.0.0.1:8000/openapi.json

// Schema Types
export namespace Schemas {
  export interface AdaptIn {
    factor_returns_window: Record<string, number[]>
  }

  export interface AnalyzeIn {
    data: Record<string, Record<string, number[]>>
    top_k?: number
  }

  export interface AttributionIn {
    period_returns: Record<string, number>
    factor_weights: Record<string, Record<string, number>>
    benchmark_weights?: any
    sectors?: any
  }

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
  }

  export interface BatchIn {
    records: Schemas.RecordIn[]
  }

  export interface Body_gpu_batch_process_api_gpu_accelerator_gpu_accelerator_batch_process_post {
    data: number[][]
    operation: string
  }

  export interface Body_gpu_convolution_api_gpu_accelerator_gpu_accelerator_convolution_post {
    signal: number[]
    kernel: number[]
  }

  export interface Body_gpu_matrix_multiply_api_gpu_accelerator_gpu_accelerator_matrix_multiply_post {
    a: number[][]
    b: number[][]
  }

  export interface Body_gpu_reduce_api_gpu_accelerator_gpu_accelerator_reduce_post {
    array: number[]
    operation?: string
  }

  export interface Body_gpu_vector_add_api_gpu_accelerator_gpu_accelerator_vector_add_post {
    a: number[]
    b: number[]
  }

  export interface Body_gpu_vector_multiply_api_gpu_accelerator_gpu_accelerator_vector_multiply_post {
    a: number[]
    b: number[]
  }

  export interface BusinessLogicErrorResponse {
    success?: boolean
    error: Record<string, any>
  }

  export interface ConfigIn {
    rules?: Schemas.RuleIn[]
    score_buy_threshold?: number
    score_sell_threshold?: number
    max_positions?: any
  }

  export interface ErrorResponse {
    success?: boolean
    error: Record<string, any>
  }

  export interface EvaluateRequest {
    returns?: number[]
    equity_curve?: any
    weights_t?: any
    weights_series?: any
  }

  export interface FactorBatch {
    data: Record<string, Record<string, number>>
  }

  export interface FeaturesIn {
    features: Record<string, number[]>
  }

  export interface FitIn {
    factor_returns: Record<string, number[]>
    ewma_alpha?: number
    vol_window?: number
    drawdown_cap?: number
    min_weight?: number
    normalize?: boolean
    regime_vol_threshold?: number
    risk_off_floor?: number
  }

  export interface ForecastIn {
    series: number[]
    method?: string
    alpha?: number
    period?: number
  }

  export interface GPUConfig {
    mode?: Schemas.GPUMode
    device_id?: number
    memory_limit?: any
    precision?: string
    enable_cache?: boolean
    cache_size?: number
    parallel_jobs?: number
    batch_size?: number
  }

  export interface GPUMode {
  }

  export interface HTTPValidationError {
    detail?: Schemas.ValidationError[]
  }

  export interface NormalizeRequest {
    symbol: string
    market: string
  }

  export interface PolicyUpdate {
    enabled_checks?: any
    max_volatility?: any
    max_drawdown?: any
    var_confidence?: any
    max_var?: any
    max_turnover?: any
    max_factor_exposure?: any
    max_total_exposure?: any
    window?: any
  }

  export interface PredictIn {
    factor_values: Record<string, number>
  }

  export interface PublishRequest {
    topic: string
    data: any
  }

  export interface Quote {
    symbol: string
    market: 'SH' | 'SZ'
    last: number
    open: number
    high: number
    low: number
    pre_close: number
    volume: number
    amount: number
    timestamp: string
  }

  export interface RecordIn {
    factor_name: string
    symbol: string
    date: string
    value: number
    version?: any
    metadata?: any
  }

  export interface RuleIn {
    factor: string
    operator: string
    threshold: number
    threshold_hi?: any
    weight?: number
    action?: number
  }

  export interface SelectIn {
    features: Record<string, number[]>
    target: number[]
    max_factors?: number
    corr_threshold?: number
    min_score?: number
    scoring?: string
    blend_alpha?: number
  }

  export interface SeriesIn {
    data: Record<string, number[]>
    method?: string
  }

  export interface StrategyRunRequest {
    model_name: string
    symbols: string[]
    market: 'SH' | 'SZ'
    params?: Record<string, any>
  }

  export interface StrategyRunResponse {
    model_name: string
    market: 'SH' | 'SZ'
    generated_at: string
    signals: Schemas.StrategySignal[]
  }

  export interface StrategySignal {
    symbol: string
    market: 'SH' | 'SZ'
    signal: 'buy' | 'sell' | 'hold'
    confidence: number
    timestamp: string
  }

  export interface UpdateIn {
    latest_returns: Record<string, number>
  }

  export interface ValidationError {
    loc: any[]
    msg: string
    type: string
  }

  export interface ValidationErrorResponse {
    success?: boolean
    error: Record<string, any>
  }

  export interface app__views__cross_market_arbitrage_router__RunIn {
    market_to_factor: Record<string, Record<string, number>>
    symbol_map?: any
    top_k?: number
  }

  export interface app__views__factor_portfolio_strategy_router__RunIn {
    factor_scores: Record<string, number>
    factor_weights?: Record<string, number>
    symbol_returns: Record<string, number[]>
    rebalance_period?: number
    long_short?: boolean
    max_weight_per_symbol?: number
    leverage_cap?: number
  }

  export interface app__views__factor_risk_parity_router__OptimizeIn {
    factor_history: Record<string, number[]>
    max_iters?: number
    tol?: number
    ridge?: number
  }

  export interface app__views__intelligent_factor_discovery_router__RunIn {
    features: Record<string, number[]>
    target: number[]
    max_factors?: number
    corr_threshold?: number
    scoring?: string
    blend_alpha?: number
  }

  export interface app__views__multi_factor_optimizer_router__OptimizeIn {
    factor_history: Record<string, number[]>
    forward_returns: number[]
    ridge?: number
    non_negative?: boolean
    sum_to_one?: boolean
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
  list_cb_api_cb_list_get(params?: any): Promise<any>
  cb_quote_api_cb_quote_get(params?: any): Promise<any>
  cb_bars_api_cb_bars_get(params?: any): Promise<any>
  get_cb_basic_info_api_cb_basic_info_get(params?: any): Promise<any>
  list_etf_api_etf_list_get(params?: any): Promise<any>
  etf_quote_api_etf_quote_get(params?: any): Promise<any>
  etf_bars_api_etf_bars_get(params?: any): Promise<any>
  get_etf_basic_info_api_etf_basic_info_get(params?: any): Promise<any>
  get_trading_calendar_api_toolbox_trading_calendar_get(params?: any): Promise<any>
  get_market_status_api_toolbox_market_status_get(params?: any): Promise<any>
  get_data_statistics_api_toolbox_data_statistics_get(params?: any): Promise<any>
  search_symbols_api_toolbox_symbol_search_get(params?: any): Promise<any>
  get_market_hours_api_toolbox_market_hours_get(params?: any): Promise<any>
  get_market_activity_api_toolbox_market_activity_get(params?: any): Promise<any>
  list_factors_api_model_factors_get(params?: any): Promise<any>
  get_factor_info_api_model_factors__factor_name__info_get(params?: any): Promise<any>
  get_factor_categories_api_model_factors_categories_get(params?: any): Promise<any>
  get_factor_recommendations_api_model_factors_recommendations_get(params?: any): Promise<any>
  compute_factor_api_model_compute_get(params?: any): Promise<any>
  reload_factor_plugins_api_model_plugins_reload_post(params?: any): Promise<any>
  get_performance_metrics_api_performance_metrics_get(params?: any): Promise<any>
  get_operation_metrics_api_performance_metrics_operation__operation__get(params?: any): Promise<any>
  get_cache_stats_api_performance_cache_stats_get(params?: any): Promise<any>
  clear_cache_api_performance_cache_clear_post(params?: any): Promise<any>
  get_system_status_api_performance_system_status_get(params?: any): Promise<any>
  health_check_api_performance_health_get(params?: any): Promise<any>
  get_error_summary_api_errors_errors_summary_get(params?: any): Promise<any>
  get_recent_errors_api_errors_errors_recent_get(params?: any): Promise<any>
  get_factor_errors_api_errors_errors_factor__factor_name__get(params?: any): Promise<any>
  get_null_summary_api_errors_nulls_summary_get(params?: any): Promise<any>
  detect_nulls_in_data_api_errors_nulls_detect_get(params?: any): Promise<any>
  get_factor_monitoring_summary_api_errors_monitor_factors_get(params?: any): Promise<any>
  get_single_factor_monitoring_api_errors_monitor_factor__factor_name__get(params?: any): Promise<any>
  get_monitoring_report_api_errors_monitor_report_get(params?: any): Promise<any>
  clear_error_logs_api_errors_errors_clear_post(params?: any): Promise<any>
  health_check_api_errors_health_get(params?: any): Promise<any>
  get_factor_recommendations_api_factors_recommend_post(params?: any): Promise<any>
  get_factor_classifications_api_factors_classifications_get(params?: any): Promise<any>
  get_factors_by_complexity_api_factors_by_complexity__complexity__get(params?: any): Promise<any>
  get_factors_by_strategy_api_factors_by_strategy__strategy__get(params?: any): Promise<any>
  get_factors_by_market_condition_api_factors_by_market_condition__condition__get(params?: any): Promise<any>
  get_factors_by_risk_level_api_factors_by_risk_level__risk_level__get(params?: any): Promise<any>
  get_factors_by_data_requirements_api_factors_by_data_requirements_get(params?: any): Promise<any>
  get_factors_by_period_availability_api_factors_by_period_availability__periods__get(params?: any): Promise<any>
  compare_factors_api_factors_compare_post(params?: any): Promise<any>
  get_factor_profile_api_factors_profile__factor_name__get(params?: any): Promise<any>
  get_quick_start_guide_api_factors_quick_start_get(params?: any): Promise<any>
  export_classifications_api_factors_export_get(params?: any): Promise<any>
  health_check_api_factors_health_get(params?: any): Promise<any>
  assess_factor_quality_api_factor_quality_factor_quality_assess_post(params?: any): Promise<any>
  get_factor_quality_report_api_factor_quality_factor_quality_report__factor_name__get(params?: any): Promise<any>
  get_factor_quality_history_api_factor_quality_factor_quality_history__factor_name__get(params?: any): Promise<any>
  get_all_quality_reports_api_factor_quality_factor_quality_all_reports_get(params?: any): Promise<any>
  get_quality_metrics_api_factor_quality_factor_quality_metrics_get(params?: any): Promise<any>
  batch_assess_factors_api_factor_quality_factor_quality_batch_assess_post(params?: any): Promise<any>
  get_quality_summary_api_factor_quality_factor_quality_summary_get(params?: any): Promise<any>
  get_gpu_status_api_gpu_accelerator_gpu_accelerator_status_get(params?: any): Promise<any>
  get_gpu_devices_api_gpu_accelerator_gpu_accelerator_devices_get(params?: any): Promise<any>
  get_gpu_modes_api_gpu_accelerator_gpu_accelerator_modes_get(params?: any): Promise<any>
  get_gpu_operations_api_gpu_accelerator_gpu_accelerator_operations_get(params?: any): Promise<any>
  switch_gpu_mode_api_gpu_accelerator_gpu_accelerator_switch_mode_post(params?: any): Promise<any>
  update_gpu_config_api_gpu_accelerator_gpu_accelerator_update_config_post(params?: any): Promise<any>
  get_gpu_memory_usage_api_gpu_accelerator_gpu_accelerator_memory_usage_get(params?: any): Promise<any>
  get_gpu_performance_stats_api_gpu_accelerator_gpu_accelerator_performance_stats_get(params?: any): Promise<any>
  clear_gpu_performance_stats_api_gpu_accelerator_gpu_accelerator_clear_performance_stats_delete(params?: any): Promise<any>
  gpu_vector_add_api_gpu_accelerator_gpu_accelerator_vector_add_post(params?: any): Promise<any>
  gpu_vector_multiply_api_gpu_accelerator_gpu_accelerator_vector_multiply_post(params?: any): Promise<any>
  gpu_matrix_multiply_api_gpu_accelerator_gpu_accelerator_matrix_multiply_post(params?: any): Promise<any>
  gpu_reduce_api_gpu_accelerator_gpu_accelerator_reduce_post(params?: any): Promise<any>
  gpu_sort_api_gpu_accelerator_gpu_accelerator_sort_post(params?: any): Promise<any>
  gpu_fft_api_gpu_accelerator_gpu_accelerator_fft_post(params?: any): Promise<any>
  gpu_convolution_api_gpu_accelerator_gpu_accelerator_convolution_post(params?: any): Promise<any>
  gpu_batch_process_api_gpu_accelerator_gpu_accelerator_batch_process_post(params?: any): Promise<any>
  run_gpu_benchmark_api_gpu_accelerator_gpu_accelerator_benchmark_get(params?: any): Promise<any>
  check_gpu_health_api_gpu_accelerator_gpu_accelerator_health_get(params?: any): Promise<any>
  upsert_record_api_factor_database_api_factor_database_upsert_post(params?: any): Promise<any>
  upsert_batch_api_factor_database_api_factor_database_upsert_batch_post(params?: any): Promise<any>
  get_value_api_factor_database_api_factor_database_value_get(params?: any): Promise<any>
  get_latest_api_factor_database_api_factor_database_latest_get(params?: any): Promise<any>
  get_range_api_factor_database_api_factor_database_range_get(params?: any): Promise<any>
  factors_for_symbol_api_factor_database_api_factor_database_factors_for_symbol_get(params?: any): Promise<any>
  symbols_for_factor_api_factor_database_api_factor_database_symbols_for_factor_get(params?: any): Promise<any>
  upsert_metadata_api_factor_database_api_factor_database_metadata_post(params?: any): Promise<any>
  get_metadata_api_factor_database_api_factor_database_metadata_get(params?: any): Promise<any>
  cleanup_api_factor_database_api_factor_database_cleanup_delete(params?: any): Promise<any>
  vacuum_api_factor_database_api_factor_database_maintain_vacuum_post(params?: any): Promise<any>
  get_policy_api_factor_risk_api_factor_risk_policy_get(params?: any): Promise<any>
  update_policy_api_factor_risk_api_factor_risk_policy_post(params?: any): Promise<any>
  evaluate_api_factor_risk_api_factor_risk_evaluate_post(params?: any): Promise<any>
  history_api_factor_risk_api_factor_risk_history_get(params?: any): Promise<any>
  publish_api_streaming_api_stream_publish_post(params?: any): Promise<any>
  list_topics_api_streaming_api_stream_topics_get(params?: any): Promise<any>
  create_topic_api_streaming_api_stream_topics__name__post(params?: any): Promise<any>
  delete_topic_api_streaming_api_stream_topics__name__delete(params?: any): Promise<any>
  markets_api_multi_market_api_multi_market_markets_get(params?: any): Promise<any>
  normalize_api_multi_market_api_multi_market_normalize_post(params?: any): Promise<any>
  ohlcv_api_multi_market_api_multi_market_ohlcv_get(params?: any): Promise<any>
  get_config_api_factor_signal_api_factor_signals_config_get(params?: any): Promise<any>
  set_config_api_factor_signal_api_factor_signals_config_post(params?: any): Promise<any>
  generate_api_factor_signal_api_factor_signals_generate_post(params?: any): Promise<any>
  compute_api_performance_attribution_api_performance_attribution_compute_post(params?: any): Promise<any>
  methods_api_performance_attribution_api_performance_attribution_methods_get(params?: any): Promise<any>
  correlation_matrix_api_factor_correlation_api_factor_correlation_matrix_post(params?: any): Promise<any>
  rolling_api_factor_correlation_api_factor_correlation_rolling_post(params?: any): Promise<any>
  top_pairs_api_factor_correlation_api_factor_correlation_top_pairs_post(params?: any): Promise<any>
  methods_api_factor_correlation_api_factor_correlation_methods_get(params?: any): Promise<any>
  fit_api_ml_discovery_api_ml_factor_discovery_fit_post(params?: any): Promise<any>
  transform_api_ml_discovery_api_ml_factor_discovery_transform_post(params?: any): Promise<any>
  methods_api_ml_discovery_api_ml_factor_discovery_methods_get(params?: any): Promise<any>
  select_api_factor_selection_api_factor_selection_select_post(params?: any): Promise<any>
  methods_api_factor_selection_api_factor_selection_methods_get(params?: any): Promise<any>
  fit_api_adaptive_model_api_adaptive_factor_model_fit_post(params?: any): Promise<any>
  update_api_adaptive_model_api_adaptive_factor_model_update_post(params?: any): Promise<any>
  adapt_api_adaptive_model_api_adaptive_factor_model_adapt_post(params?: any): Promise<any>
  predict_api_adaptive_model_api_adaptive_factor_model_predict_post(params?: any): Promise<any>
  status_api_adaptive_model_api_adaptive_factor_model_status_get(params?: any): Promise<any>
  run_api_intelligent_discovery_api_intelligent_factor_discovery_run_post(params?: any): Promise<any>
  methods_api_intelligent_discovery_api_intelligent_factor_discovery_methods_get(params?: any): Promise<any>
  run_api_cross_market_arbitrage_api_cross_market_arbitrage_run_post(params?: any): Promise<any>
  methods_api_cross_market_arbitrage_api_cross_market_arbitrage_methods_get(params?: any): Promise<any>
  optimize_api_multi_factor_optimizer_api_multi_factor_optimizer_optimize_post(params?: any): Promise<any>
  methods_api_multi_factor_optimizer_api_multi_factor_optimizer_methods_get(params?: any): Promise<any>
  run_api_factor_portfolio_strategy_api_factor_portfolio_strategy_run_post(params?: any): Promise<any>
  methods_api_factor_portfolio_strategy_api_factor_portfolio_strategy_methods_get(params?: any): Promise<any>
  optimize_api_factor_risk_parity_api_factor_risk_parity_optimize_post(params?: any): Promise<any>
  methods_api_factor_risk_parity_api_factor_risk_parity_methods_get(params?: any): Promise<any>
  forecast_api_factor_time_series_forecast_api_factor_ts_forecast_forecast_post(params?: any): Promise<any>
  methods_api_factor_time_series_forecast_api_factor_ts_forecast_methods_get(params?: any): Promise<any>
  analyze_api_factor_microstructure_api_factor_microstructure_analyze_post(params?: any): Promise<any>
  methods_api_factor_microstructure_api_factor_microstructure_methods_get(params?: any): Promise<any>
  list_models_api_strategy_models_get(params?: any): Promise<any>
  models_detail_api_strategy_models_detail_get(params?: any): Promise<any>
  run_strategy_api_strategy_run_post(params?: any): Promise<any>
  reload_models_api_strategy_models_reload_post(params?: any): Promise<any>
  health_check_health_get(params?: any): Promise<any>
  root__get(params?: any): Promise<any>
}

// Request/Response Types
export namespace Requests {
  export interface Compute_factor_api_model_compute_getRequest {
  }

  export interface Get_factor_recommendations_api_factors_recommend_postRequest {
  }

  export interface Compare_factors_api_factors_compare_postRequest {
  }

  export interface Batch_assess_factors_api_factor_quality_factor_quality_batch_assess_postRequest {
  }

  export interface Switch_gpu_mode_api_gpu_accelerator_gpu_accelerator_switch_mode_postRequest {
  }

  export interface Update_gpu_config_api_gpu_accelerator_gpu_accelerator_update_config_postRequest {
  }

  export interface Gpu_vector_add_api_gpu_accelerator_gpu_accelerator_vector_add_postRequest {
  }

  export interface Gpu_vector_multiply_api_gpu_accelerator_gpu_accelerator_vector_multiply_postRequest {
  }

  export interface Gpu_matrix_multiply_api_gpu_accelerator_gpu_accelerator_matrix_multiply_postRequest {
  }

  export interface Gpu_reduce_api_gpu_accelerator_gpu_accelerator_reduce_postRequest {
  }

  export interface Gpu_sort_api_gpu_accelerator_gpu_accelerator_sort_postRequest {
  }

  export interface Gpu_fft_api_gpu_accelerator_gpu_accelerator_fft_postRequest {
  }

  export interface Gpu_convolution_api_gpu_accelerator_gpu_accelerator_convolution_postRequest {
  }

  export interface Gpu_batch_process_api_gpu_accelerator_gpu_accelerator_batch_process_postRequest {
  }

  export interface Upsert_record_api_factor_database_api_factor_database_upsert_postRequest {
  }

  export interface Upsert_batch_api_factor_database_api_factor_database_upsert_batch_postRequest {
  }

  export interface Update_policy_api_factor_risk_api_factor_risk_policy_postRequest {
  }

  export interface Evaluate_api_factor_risk_api_factor_risk_evaluate_postRequest {
  }

  export interface Publish_api_streaming_api_stream_publish_postRequest {
  }

  export interface Normalize_api_multi_market_api_multi_market_normalize_postRequest {
  }

  export interface Set_config_api_factor_signal_api_factor_signals_config_postRequest {
  }

  export interface Generate_api_factor_signal_api_factor_signals_generate_postRequest {
  }

  export interface Compute_api_performance_attribution_api_performance_attribution_compute_postRequest {
  }

  export interface Correlation_matrix_api_factor_correlation_api_factor_correlation_matrix_postRequest {
  }

  export interface Rolling_api_factor_correlation_api_factor_correlation_rolling_postRequest {
  }

  export interface Top_pairs_api_factor_correlation_api_factor_correlation_top_pairs_postRequest {
  }

  export interface Fit_api_ml_discovery_api_ml_factor_discovery_fit_postRequest {
  }

  export interface Transform_api_ml_discovery_api_ml_factor_discovery_transform_postRequest {
  }

  export interface Select_api_factor_selection_api_factor_selection_select_postRequest {
  }

  export interface Fit_api_adaptive_model_api_adaptive_factor_model_fit_postRequest {
  }

  export interface Update_api_adaptive_model_api_adaptive_factor_model_update_postRequest {
  }

  export interface Adapt_api_adaptive_model_api_adaptive_factor_model_adapt_postRequest {
  }

  export interface Predict_api_adaptive_model_api_adaptive_factor_model_predict_postRequest {
  }

  export interface Run_api_intelligent_discovery_api_intelligent_factor_discovery_run_postRequest {
  }

  export interface Run_api_cross_market_arbitrage_api_cross_market_arbitrage_run_postRequest {
  }

  export interface Optimize_api_multi_factor_optimizer_api_multi_factor_optimizer_optimize_postRequest {
  }

  export interface Run_api_factor_portfolio_strategy_api_factor_portfolio_strategy_run_postRequest {
  }

  export interface Optimize_api_factor_risk_parity_api_factor_risk_parity_optimize_postRequest {
  }

  export interface Forecast_api_factor_time_series_forecast_api_factor_ts_forecast_forecast_postRequest {
  }

  export interface Analyze_api_factor_microstructure_api_factor_microstructure_analyze_postRequest {
  }

  export interface Run_strategy_api_strategy_run_postRequest {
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

  export interface List_cb_api_cb_list_getResponse {
  }

  export interface Cb_quote_api_cb_quote_getResponse {
  }

  export interface Cb_bars_api_cb_bars_getResponse {
  }

  export interface Get_cb_basic_info_api_cb_basic_info_getResponse {
  }

  export interface List_etf_api_etf_list_getResponse {
  }

  export interface Etf_quote_api_etf_quote_getResponse {
  }

  export interface Etf_bars_api_etf_bars_getResponse {
  }

  export interface Get_etf_basic_info_api_etf_basic_info_getResponse {
  }

  export interface Get_trading_calendar_api_toolbox_trading_calendar_getResponse {
  }

  export interface Get_market_status_api_toolbox_market_status_getResponse {
  }

  export interface Get_data_statistics_api_toolbox_data_statistics_getResponse {
  }

  export interface Search_symbols_api_toolbox_symbol_search_getResponse {
  }

  export interface Get_market_hours_api_toolbox_market_hours_getResponse {
  }

  export interface Get_market_activity_api_toolbox_market_activity_getResponse {
  }

  export interface List_factors_api_model_factors_getResponse {
  }

  export interface Get_factor_info_api_model_factors__factor_name__info_getResponse {
  }

  export interface Get_factor_categories_api_model_factors_categories_getResponse {
  }

  export interface Get_factor_recommendations_api_model_factors_recommendations_getResponse {
  }

  export interface Compute_factor_api_model_compute_getResponse {
  }

  export interface Reload_factor_plugins_api_model_plugins_reload_postResponse {
  }

  export interface Get_performance_metrics_api_performance_metrics_getResponse {
  }

  export interface Get_operation_metrics_api_performance_metrics_operation__operation__getResponse {
  }

  export interface Get_cache_stats_api_performance_cache_stats_getResponse {
  }

  export interface Clear_cache_api_performance_cache_clear_postResponse {
  }

  export interface Get_system_status_api_performance_system_status_getResponse {
  }

  export interface Health_check_api_performance_health_getResponse {
  }

  export interface Get_error_summary_api_errors_errors_summary_getResponse {
  }

  export interface Get_recent_errors_api_errors_errors_recent_getResponse {
  }

  export interface Get_factor_errors_api_errors_errors_factor__factor_name__getResponse {
  }

  export interface Get_null_summary_api_errors_nulls_summary_getResponse {
  }

  export interface Detect_nulls_in_data_api_errors_nulls_detect_getResponse {
  }

  export interface Get_factor_monitoring_summary_api_errors_monitor_factors_getResponse {
  }

  export interface Get_single_factor_monitoring_api_errors_monitor_factor__factor_name__getResponse {
  }

  export interface Get_monitoring_report_api_errors_monitor_report_getResponse {
  }

  export interface Clear_error_logs_api_errors_errors_clear_postResponse {
  }

  export interface Health_check_api_errors_health_getResponse {
  }

  export interface Get_factor_recommendations_api_factors_recommend_postResponse {
  }

  export interface Get_factor_classifications_api_factors_classifications_getResponse {
  }

  export interface Get_factors_by_complexity_api_factors_by_complexity__complexity__getResponse {
  }

  export interface Get_factors_by_strategy_api_factors_by_strategy__strategy__getResponse {
  }

  export interface Get_factors_by_market_condition_api_factors_by_market_condition__condition__getResponse {
  }

  export interface Get_factors_by_risk_level_api_factors_by_risk_level__risk_level__getResponse {
  }

  export interface Get_factors_by_data_requirements_api_factors_by_data_requirements_getResponse {
  }

  export interface Get_factors_by_period_availability_api_factors_by_period_availability__periods__getResponse {
  }

  export interface Compare_factors_api_factors_compare_postResponse {
  }

  export interface Get_factor_profile_api_factors_profile__factor_name__getResponse {
  }

  export interface Get_quick_start_guide_api_factors_quick_start_getResponse {
  }

  export interface Export_classifications_api_factors_export_getResponse {
  }

  export interface Health_check_api_factors_health_getResponse {
  }

  export interface Assess_factor_quality_api_factor_quality_factor_quality_assess_postResponse {
  }

  export interface Get_factor_quality_report_api_factor_quality_factor_quality_report__factor_name__getResponse {
  }

  export interface Get_factor_quality_history_api_factor_quality_factor_quality_history__factor_name__getResponse {
  }

  export interface Get_all_quality_reports_api_factor_quality_factor_quality_all_reports_getResponse {
  }

  export interface Get_quality_metrics_api_factor_quality_factor_quality_metrics_getResponse {
  }

  export interface Batch_assess_factors_api_factor_quality_factor_quality_batch_assess_postResponse {
  }

  export interface Get_quality_summary_api_factor_quality_factor_quality_summary_getResponse {
  }

  export interface Get_gpu_status_api_gpu_accelerator_gpu_accelerator_status_getResponse {
  }

  export interface Get_gpu_devices_api_gpu_accelerator_gpu_accelerator_devices_getResponse {
  }

  export interface Get_gpu_modes_api_gpu_accelerator_gpu_accelerator_modes_getResponse {
  }

  export interface Get_gpu_operations_api_gpu_accelerator_gpu_accelerator_operations_getResponse {
  }

  export interface Switch_gpu_mode_api_gpu_accelerator_gpu_accelerator_switch_mode_postResponse {
  }

  export interface Update_gpu_config_api_gpu_accelerator_gpu_accelerator_update_config_postResponse {
  }

  export interface Get_gpu_memory_usage_api_gpu_accelerator_gpu_accelerator_memory_usage_getResponse {
  }

  export interface Get_gpu_performance_stats_api_gpu_accelerator_gpu_accelerator_performance_stats_getResponse {
  }

  export interface Clear_gpu_performance_stats_api_gpu_accelerator_gpu_accelerator_clear_performance_stats_deleteResponse {
  }

  export interface Gpu_vector_add_api_gpu_accelerator_gpu_accelerator_vector_add_postResponse {
  }

  export interface Gpu_vector_multiply_api_gpu_accelerator_gpu_accelerator_vector_multiply_postResponse {
  }

  export interface Gpu_matrix_multiply_api_gpu_accelerator_gpu_accelerator_matrix_multiply_postResponse {
  }

  export interface Gpu_reduce_api_gpu_accelerator_gpu_accelerator_reduce_postResponse {
  }

  export interface Gpu_sort_api_gpu_accelerator_gpu_accelerator_sort_postResponse {
  }

  export interface Gpu_fft_api_gpu_accelerator_gpu_accelerator_fft_postResponse {
  }

  export interface Gpu_convolution_api_gpu_accelerator_gpu_accelerator_convolution_postResponse {
  }

  export interface Gpu_batch_process_api_gpu_accelerator_gpu_accelerator_batch_process_postResponse {
  }

  export interface Run_gpu_benchmark_api_gpu_accelerator_gpu_accelerator_benchmark_getResponse {
  }

  export interface Check_gpu_health_api_gpu_accelerator_gpu_accelerator_health_getResponse {
  }

  export interface Upsert_record_api_factor_database_api_factor_database_upsert_postResponse {
  }

  export interface Upsert_batch_api_factor_database_api_factor_database_upsert_batch_postResponse {
  }

  export interface Get_value_api_factor_database_api_factor_database_value_getResponse {
  }

  export interface Get_latest_api_factor_database_api_factor_database_latest_getResponse {
  }

  export interface Get_range_api_factor_database_api_factor_database_range_getResponse {
  }

  export interface Factors_for_symbol_api_factor_database_api_factor_database_factors_for_symbol_getResponse {
  }

  export interface Symbols_for_factor_api_factor_database_api_factor_database_symbols_for_factor_getResponse {
  }

  export interface Upsert_metadata_api_factor_database_api_factor_database_metadata_postResponse {
  }

  export interface Get_metadata_api_factor_database_api_factor_database_metadata_getResponse {
  }

  export interface Cleanup_api_factor_database_api_factor_database_cleanup_deleteResponse {
  }

  export interface Vacuum_api_factor_database_api_factor_database_maintain_vacuum_postResponse {
  }

  export interface Get_policy_api_factor_risk_api_factor_risk_policy_getResponse {
  }

  export interface Update_policy_api_factor_risk_api_factor_risk_policy_postResponse {
  }

  export interface Evaluate_api_factor_risk_api_factor_risk_evaluate_postResponse {
  }

  export interface History_api_factor_risk_api_factor_risk_history_getResponse {
  }

  export interface Publish_api_streaming_api_stream_publish_postResponse {
  }

  export interface List_topics_api_streaming_api_stream_topics_getResponse {
  }

  export interface Create_topic_api_streaming_api_stream_topics__name__postResponse {
  }

  export interface Delete_topic_api_streaming_api_stream_topics__name__deleteResponse {
  }

  export interface Markets_api_multi_market_api_multi_market_markets_getResponse {
  }

  export interface Normalize_api_multi_market_api_multi_market_normalize_postResponse {
  }

  export interface Ohlcv_api_multi_market_api_multi_market_ohlcv_getResponse {
  }

  export interface Get_config_api_factor_signal_api_factor_signals_config_getResponse {
  }

  export interface Set_config_api_factor_signal_api_factor_signals_config_postResponse {
  }

  export interface Generate_api_factor_signal_api_factor_signals_generate_postResponse {
  }

  export interface Compute_api_performance_attribution_api_performance_attribution_compute_postResponse {
  }

  export interface Methods_api_performance_attribution_api_performance_attribution_methods_getResponse {
  }

  export interface Correlation_matrix_api_factor_correlation_api_factor_correlation_matrix_postResponse {
  }

  export interface Rolling_api_factor_correlation_api_factor_correlation_rolling_postResponse {
  }

  export interface Top_pairs_api_factor_correlation_api_factor_correlation_top_pairs_postResponse {
  }

  export interface Methods_api_factor_correlation_api_factor_correlation_methods_getResponse {
  }

  export interface Fit_api_ml_discovery_api_ml_factor_discovery_fit_postResponse {
  }

  export interface Transform_api_ml_discovery_api_ml_factor_discovery_transform_postResponse {
  }

  export interface Methods_api_ml_discovery_api_ml_factor_discovery_methods_getResponse {
  }

  export interface Select_api_factor_selection_api_factor_selection_select_postResponse {
  }

  export interface Methods_api_factor_selection_api_factor_selection_methods_getResponse {
  }

  export interface Fit_api_adaptive_model_api_adaptive_factor_model_fit_postResponse {
  }

  export interface Update_api_adaptive_model_api_adaptive_factor_model_update_postResponse {
  }

  export interface Adapt_api_adaptive_model_api_adaptive_factor_model_adapt_postResponse {
  }

  export interface Predict_api_adaptive_model_api_adaptive_factor_model_predict_postResponse {
  }

  export interface Status_api_adaptive_model_api_adaptive_factor_model_status_getResponse {
  }

  export interface Run_api_intelligent_discovery_api_intelligent_factor_discovery_run_postResponse {
  }

  export interface Methods_api_intelligent_discovery_api_intelligent_factor_discovery_methods_getResponse {
  }

  export interface Run_api_cross_market_arbitrage_api_cross_market_arbitrage_run_postResponse {
  }

  export interface Methods_api_cross_market_arbitrage_api_cross_market_arbitrage_methods_getResponse {
  }

  export interface Optimize_api_multi_factor_optimizer_api_multi_factor_optimizer_optimize_postResponse {
  }

  export interface Methods_api_multi_factor_optimizer_api_multi_factor_optimizer_methods_getResponse {
  }

  export interface Run_api_factor_portfolio_strategy_api_factor_portfolio_strategy_run_postResponse {
  }

  export interface Methods_api_factor_portfolio_strategy_api_factor_portfolio_strategy_methods_getResponse {
  }

  export interface Optimize_api_factor_risk_parity_api_factor_risk_parity_optimize_postResponse {
  }

  export interface Methods_api_factor_risk_parity_api_factor_risk_parity_methods_getResponse {
  }

  export interface Forecast_api_factor_time_series_forecast_api_factor_ts_forecast_forecast_postResponse {
  }

  export interface Methods_api_factor_time_series_forecast_api_factor_ts_forecast_methods_getResponse {
  }

  export interface Analyze_api_factor_microstructure_api_factor_microstructure_analyze_postResponse {
  }

  export interface Methods_api_factor_microstructure_api_factor_microstructure_methods_getResponse {
  }

  export interface List_models_api_strategy_models_getResponse {
  }

  export interface Models_detail_api_strategy_models_detail_getResponse {
  }

  export interface Run_strategy_api_strategy_run_postResponse {
  }

  export interface Reload_models_api_strategy_models_reload_postResponse {
  }

  export interface Health_check_health_getResponse {
  }

  export interface Root__getResponse {
  }

}

// Export all types
export * from "./api-types"
