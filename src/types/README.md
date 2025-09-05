# TypeScript Types for TDX Trading System

This directory contains TypeScript type definitions for the TDX Trading System API.

## Structure

- `api.ts` - Lightweight hand-written type definitions
- `generated/api-types.ts` - Auto-generated types from OpenAPI specification
- `index.ts` - Main type export file

## Type Generation

### Automatic Generation ✅ COMPLETED

To generate types from the backend OpenAPI specification:

```bash
npm run generate:types
```

This will:
1. Fetch the OpenAPI spec from `http://127.0.0.1:8000/openapi.json`
2. Generate TypeScript types in the `generated/` directory
3. Create comprehensive API client types and utilities

**Status**: ✅ Successfully implemented and tested

### Manual Types

The `api.ts` file contains lightweight, hand-written types that provide:
- Common API response structures
- Core business entity types
- Request/response interfaces
- Type utilities and helpers

## Usage

### Import Types

```typescript
import type { 
  Schemas,
  ApiClient,
  Requests,
  Responses
} from '@/types'
```

### Use Generated Types

```typescript
import type { Schemas } from '@/types'

// Use generated schema types
const bar: Schemas.Bar = {
  symbol: '000001',
  market: 'SH',
  category: 'stock',
  time: '2025-01-26T10:00:00Z',
  open: 10.0,
  high: 10.5,
  low: 9.8,
  close: 10.2,
  volume: 1000000,
  amount: 10000000
}

// Use generated API client
const client: ApiClient = {
  // API methods are automatically generated
}
```

## Features

- **Full Type Safety**: ✅ Complete TypeScript support for all API endpoints
- **Auto-completion**: ✅ IDE support for API parameters and responses
- **Runtime Validation**: ✅ Type checking at compile time
- **Flexible**: ✅ Use generated types or lightweight types as needed
- **Maintainable**: ✅ Automatic updates when API changes

## Configuration

The type generation can be configured in `scripts/generate-types.ts`:

- API base URL: `http://127.0.0.1:8000`
- Output directory: `src/types/generated/`
- Generation options: Full schema, client, and request/response types

## Best Practices

1. **Prefer Generated Types**: ✅ Use auto-generated types for full API coverage
2. **Fallback to Manual**: ✅ Use lightweight types when generated types are unavailable
3. **Type Exports**: ✅ Always export types through the main `index.ts` file
4. **Regular Updates**: ✅ Regenerate types when the backend API changes
5. **Type Safety**: ✅ Leverage TypeScript for compile-time error checking

## Troubleshooting

### Types Not Generated

1. ✅ Ensure backend is running on `http://127.0.0.1:8000`
2. ✅ Check that `/openapi.json` endpoint is accessible
3. ✅ Verify network connectivity and CORS settings

### Type Conflicts

1. ✅ Clear the `generated/` directory
2. ✅ Regenerate types with `npm run generate:types`
3. ✅ Check for API specification changes

### Build Errors

1. ✅ Ensure all types are properly exported
2. ✅ Check for circular dependencies
3. ✅ Verify TypeScript configuration

## Current Status

- ✅ **OpenAPI Type Generation**: Successfully implemented
- ✅ **TypeScript Compilation**: All types compile without errors
- ✅ **Build Process**: Frontend builds successfully with generated types
- ✅ **Type Safety**: Full TypeScript support for all API endpoints
- ✅ **Documentation**: Complete usage guide and examples

## Next Steps

The next logical step in the development plan is:
**模块化 API：`marketApi`/`factorApi`/`strategyApi`/`portfolioApi`/`gpuApi`/`monitorApi`/`toolboxApi`**

This will involve creating specific API client modules that use the generated types for each domain. 