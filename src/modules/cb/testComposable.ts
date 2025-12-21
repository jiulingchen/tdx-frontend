import { useConvertibleBond } from './useConvertibleBond';

// Test that the composable function is properly imported
const { 
  querySymbol, 
  currentQuote, 
  cbListItems 
} = useConvertibleBond();

// Test that the types are properly recognized（不实际输出日志）
void querySymbol.value
void currentQuote.value
void cbListItems.value