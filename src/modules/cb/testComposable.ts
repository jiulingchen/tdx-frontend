import { useConvertibleBond } from './useConvertibleBond';

// Test that the composable function is properly imported
const { 
  querySymbol, 
  currentQuote, 
  cbListItems 
} = useConvertibleBond();

// Test that the types are properly recognized
console.log(querySymbol.value);
console.log(currentQuote.value);
console.log(cbListItems.value);