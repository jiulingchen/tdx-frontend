export declare namespace Schemas {
    interface Bar {
        symbol: string;
        market: 'SH' | 'SZ';
        category: string;
        time: string;
        open: number;
        high: number;
        low: number;
        close: number;
        volume: number;
        amount: number;
    }
    interface BarsResponse {
        symbol: string;
        market: 'SH' | 'SZ';
        category: string;
        count: number;
        bars: Schemas.Bar[];
        name?: any;
    }
    interface ForecastIn {
        series: number[];
        method?: string;
        alpha?: number;
        period?: number;
    }
    interface HTTPValidationError {
        detail?: Schemas.ValidationError[];
    }
    interface Quote {
        symbol: string;
        market: 'SH' | 'SZ';
        name?: any;
        last: number;
        open: number;
        high: number;
        low: number;
        pre_close: number;
        volume: number;
        amount: number;
        timestamp: string;
    }
    interface SeriesIn {
        data: Record<string, number[]>;
        method?: string;
    }
    interface ValidationError {
        loc: any[];
        msg: string;
        type: string;
    }
}
export interface ApiClient {
    get_quote_api_market_quote_get(params?: any): Promise<any>;
    get_bars_api_market_bars_get(params?: any): Promise<any>;
    get_realtime_bars_api_market_realtime_bars_get(params?: any): Promise<any>;
    list_stocks_api_market_list_get(params?: any): Promise<any>;
    list_stocks_paged_api_market_list_paged_get(params?: any): Promise<any>;
    get_stock_info_api_market_info_get(params?: any): Promise<any>;
    get_latest_tips_api_market_latest_tips_get(params?: any): Promise<any>;
    get_company_profile_api_market_company_profile_get(params?: any): Promise<any>;
    get_financials_api_market_financials_get(params?: any): Promise<any>;
    get_shareholders_api_market_shareholders_get(params?: any): Promise<any>;
    get_capital_structure_api_market_capital_structure_get(params?: any): Promise<any>;
    get_capital_operations_api_market_capital_operations_get(params?: any): Promise<any>;
    get_industry_comments_api_market_industry_comments_get(params?: any): Promise<any>;
    get_industry_analysis_api_market_industry_analysis_get(params?: any): Promise<any>;
    get_company_events_api_market_company_events_get(params?: any): Promise<any>;
    get_xdxr_details_api_market_xdxr_get(params?: any): Promise<any>;
    get_research_reports_api_market_research_reports_get(params?: any): Promise<any>;
    get_business_analysis_api_market_business_analysis_get(params?: any): Promise<any>;
    get_main_funds_tracking_api_market_main_funds_tracking_get(params?: any): Promise<any>;
    get_dividends_splits_api_market_dividends_splits_get(params?: any): Promise<any>;
    get_executive_governance_api_market_executive_governance_get(params?: any): Promise<any>;
    get_dragon_tiger_list_api_market_dragon_tiger_list_get(params?: any): Promise<any>;
    get_related_stocks_api_market_related_stocks_get(params?: any): Promise<any>;
    get_funds_flow_api_market_funds_flow_get(params?: any): Promise<any>;
    get_transactions_api_market_transactions_get(params?: any): Promise<any>;
    get_transactions_history_api_market_transactions_history_get(params?: any): Promise<any>;
    get_ticks_alias_api_market_ticks_get(params?: any): Promise<any>;
    get_ticks_history_alias_api_market_ticks_history_get(params?: any): Promise<any>;
    get_tape_anomalies_api_market_tape_anomalies_get(params?: any): Promise<any>;
    get_trader_must_read_api_market_must_read_get(params?: any): Promise<any>;
    get_chip_distribution_api_market_chip_distribution_get(params?: any): Promise<any>;
    get_quotes_batch_api_market_quotes_get(params?: any): Promise<any>;
    get_index_bars_api_market_index_bars_get(params?: any): Promise<any>;
    get_time_sharing_api_market_time_sharing_get(params?: any): Promise<any>;
    get_time_sharing_history_api_market_time_sharing_history_get(params?: any): Promise<any>;
    get_realtime_bars_websocket_info_api_market_realtime_bars_ws_info_get(params?: any): Promise<any>;
    list_convertible_bonds_api_cb_list_get(params?: any): Promise<any>;
    list_convertible_bonds_paged_api_cb_list_paged_get(params?: any): Promise<any>;
    get_quote_api_cb_quote_get(params?: any): Promise<any>;
    get_quotes_batch_unified_api_cb_quotes_get(params?: any): Promise<any>;
    get_bars_api_cb_bars_get(params?: any): Promise<any>;
    get_cb_info_api_cb_info_get(params?: any): Promise<any>;
    get_realtime_bars_api_cb_realtime_bars_get(params?: any): Promise<any>;
    get_realtime_bars_websocket_info_api_cb_realtime_bars_ws_info_get(params?: any): Promise<any>;
    list_etfs_api_etf_list_get(params?: any): Promise<any>;
    get_quote_api_etf_quote_get(params?: any): Promise<any>;
    get_bars_api_etf_bars_get(params?: any): Promise<any>;
    get_etf_info_api_etf_info_get(params?: any): Promise<any>;
    get_trading_calendar_api_toolbox_trading_calendar_get(params?: any): Promise<any>;
    get_market_status_api_toolbox_market_status_get(params?: any): Promise<any>;
    get_factors_factors_get(params?: any): Promise<any>;
    get_models_models_get(params?: any): Promise<any>;
    get_docs_docs_get(params?: any): Promise<any>;
    get_performance_monitor_monitor_get(params?: any): Promise<any>;
    health_check_api_errors_health_get(params?: any): Promise<any>;
    get_factor_recommendations_api_factors_recommendations_get(params?: any): Promise<any>;
    get_factor_quality_api_factor_quality_quality_get(params?: any): Promise<any>;
    get_gpu_status_api_gpu_accelerator_status_get(params?: any): Promise<any>;
    get_factors_api_factor_database_factors_get(params?: any): Promise<any>;
    get_factor_risk_api_factor_risk_risk_get(params?: any): Promise<any>;
    get_streaming_status_api_streaming_status_get(params?: any): Promise<any>;
    get_markets_api_multi_market_markets_get(params?: any): Promise<any>;
    get_factor_signals_api_factor_signal_signals_get(params?: any): Promise<any>;
    get_performance_attribution_api_performance_attribution_attribution_get(params?: any): Promise<any>;
    correlation_matrix_api_factor_correlation_matrix_post(params?: any): Promise<any>;
    rolling_api_factor_correlation_rolling_post(params?: any): Promise<any>;
    top_pairs_api_factor_correlation_top_pairs_post(params?: any): Promise<any>;
    methods_api_factor_correlation_methods_get(params?: any): Promise<any>;
    discover_factors_api_ml_discovery_discover_get(params?: any): Promise<any>;
    select_factors_api_factor_selection_select_get(params?: any): Promise<any>;
    get_adaptive_model_api_adaptive_model_model_get(params?: any): Promise<any>;
    discover_intelligent_factors_api_intelligent_discovery_discover_get(params?: any): Promise<any>;
    get_arbitrage_opportunities_api_cross_market_arbitrage_arbitrage_get(params?: any): Promise<any>;
    optimize_factors_api_multi_factor_optimizer_optimize_get(params?: any): Promise<any>;
    get_portfolio_strategy_api_factor_portfolio_strategy_strategy_get(params?: any): Promise<any>;
    get_risk_parity_api_factor_risk_parity_parity_get(params?: any): Promise<any>;
    forecast_api_factor_time_series_forecast_forecast_post(params?: any): Promise<any>;
    methods_api_factor_time_series_forecast_methods_get(params?: any): Promise<any>;
    get_microstructure_api_factor_microstructure_microstructure_get(params?: any): Promise<any>;
    get_strategies_api_strategy_strategies_get(params?: any): Promise<any>;
    health_check_health_get(params?: any): Promise<any>;
    root__get(params?: any): Promise<any>;
}
export declare namespace Requests {
    interface Correlation_matrix_api_factor_correlation_matrix_postRequest {
    }
    interface Rolling_api_factor_correlation_rolling_postRequest {
    }
    interface Top_pairs_api_factor_correlation_top_pairs_postRequest {
    }
    interface Forecast_api_factor_time_series_forecast_forecast_postRequest {
    }
}
export declare namespace Responses {
    interface Get_quote_api_market_quote_getResponse {
    }
    interface Get_bars_api_market_bars_getResponse {
    }
    interface Get_realtime_bars_api_market_realtime_bars_getResponse {
    }
    interface List_stocks_api_market_list_getResponse {
    }
    interface List_stocks_paged_api_market_list_paged_getResponse {
    }
    interface Get_stock_info_api_market_info_getResponse {
    }
    interface Get_latest_tips_api_market_latest_tips_getResponse {
    }
    interface Get_company_profile_api_market_company_profile_getResponse {
    }
    interface Get_financials_api_market_financials_getResponse {
    }
    interface Get_shareholders_api_market_shareholders_getResponse {
    }
    interface Get_capital_structure_api_market_capital_structure_getResponse {
    }
    interface Get_capital_operations_api_market_capital_operations_getResponse {
    }
    interface Get_industry_comments_api_market_industry_comments_getResponse {
    }
    interface Get_industry_analysis_api_market_industry_analysis_getResponse {
    }
    interface Get_company_events_api_market_company_events_getResponse {
    }
    interface Get_xdxr_details_api_market_xdxr_getResponse {
    }
    interface Get_research_reports_api_market_research_reports_getResponse {
    }
    interface Get_business_analysis_api_market_business_analysis_getResponse {
    }
    interface Get_main_funds_tracking_api_market_main_funds_tracking_getResponse {
    }
    interface Get_dividends_splits_api_market_dividends_splits_getResponse {
    }
    interface Get_executive_governance_api_market_executive_governance_getResponse {
    }
    interface Get_dragon_tiger_list_api_market_dragon_tiger_list_getResponse {
    }
    interface Get_related_stocks_api_market_related_stocks_getResponse {
    }
    interface Get_funds_flow_api_market_funds_flow_getResponse {
    }
    interface Get_transactions_api_market_transactions_getResponse {
    }
    interface Get_transactions_history_api_market_transactions_history_getResponse {
    }
    interface Get_ticks_alias_api_market_ticks_getResponse {
    }
    interface Get_ticks_history_alias_api_market_ticks_history_getResponse {
    }
    interface Get_tape_anomalies_api_market_tape_anomalies_getResponse {
    }
    interface Get_trader_must_read_api_market_must_read_getResponse {
    }
    interface Get_chip_distribution_api_market_chip_distribution_getResponse {
    }
    interface Get_quotes_batch_api_market_quotes_getResponse {
    }
    interface Get_index_bars_api_market_index_bars_getResponse {
    }
    interface Get_time_sharing_api_market_time_sharing_getResponse {
    }
    interface Get_time_sharing_history_api_market_time_sharing_history_getResponse {
    }
    interface Get_realtime_bars_websocket_info_api_market_realtime_bars_ws_info_getResponse {
    }
    interface List_convertible_bonds_api_cb_list_getResponse {
    }
    interface List_convertible_bonds_paged_api_cb_list_paged_getResponse {
    }
    interface Get_quote_api_cb_quote_getResponse {
    }
    interface Get_quotes_batch_unified_api_cb_quotes_getResponse {
    }
    interface Get_bars_api_cb_bars_getResponse {
    }
    interface Get_cb_info_api_cb_info_getResponse {
    }
    interface Get_realtime_bars_api_cb_realtime_bars_getResponse {
    }
    interface Get_realtime_bars_websocket_info_api_cb_realtime_bars_ws_info_getResponse {
    }
    interface List_etfs_api_etf_list_getResponse {
    }
    interface Get_quote_api_etf_quote_getResponse {
    }
    interface Get_bars_api_etf_bars_getResponse {
    }
    interface Get_etf_info_api_etf_info_getResponse {
    }
    interface Get_trading_calendar_api_toolbox_trading_calendar_getResponse {
    }
    interface Get_market_status_api_toolbox_market_status_getResponse {
    }
    interface Get_factors_factors_getResponse {
    }
    interface Get_models_models_getResponse {
    }
    interface Get_docs_docs_getResponse {
    }
    interface Get_performance_monitor_monitor_getResponse {
    }
    interface Health_check_api_errors_health_getResponse {
    }
    interface Get_factor_recommendations_api_factors_recommendations_getResponse {
    }
    interface Get_factor_quality_api_factor_quality_quality_getResponse {
    }
    interface Get_gpu_status_api_gpu_accelerator_status_getResponse {
    }
    interface Get_factors_api_factor_database_factors_getResponse {
    }
    interface Get_factor_risk_api_factor_risk_risk_getResponse {
    }
    interface Get_streaming_status_api_streaming_status_getResponse {
    }
    interface Get_markets_api_multi_market_markets_getResponse {
    }
    interface Get_factor_signals_api_factor_signal_signals_getResponse {
    }
    interface Get_performance_attribution_api_performance_attribution_attribution_getResponse {
    }
    interface Correlation_matrix_api_factor_correlation_matrix_postResponse {
    }
    interface Rolling_api_factor_correlation_rolling_postResponse {
    }
    interface Top_pairs_api_factor_correlation_top_pairs_postResponse {
    }
    interface Methods_api_factor_correlation_methods_getResponse {
    }
    interface Discover_factors_api_ml_discovery_discover_getResponse {
    }
    interface Select_factors_api_factor_selection_select_getResponse {
    }
    interface Get_adaptive_model_api_adaptive_model_model_getResponse {
    }
    interface Discover_intelligent_factors_api_intelligent_discovery_discover_getResponse {
    }
    interface Get_arbitrage_opportunities_api_cross_market_arbitrage_arbitrage_getResponse {
    }
    interface Optimize_factors_api_multi_factor_optimizer_optimize_getResponse {
    }
    interface Get_portfolio_strategy_api_factor_portfolio_strategy_strategy_getResponse {
    }
    interface Get_risk_parity_api_factor_risk_parity_parity_getResponse {
    }
    interface Forecast_api_factor_time_series_forecast_forecast_postResponse {
    }
    interface Methods_api_factor_time_series_forecast_methods_getResponse {
    }
    interface Get_microstructure_api_factor_microstructure_microstructure_getResponse {
    }
    interface Get_strategies_api_strategy_strategies_getResponse {
    }
    interface Health_check_health_getResponse {
    }
    interface Root__getResponse {
    }
}
export * from "./api-types";
