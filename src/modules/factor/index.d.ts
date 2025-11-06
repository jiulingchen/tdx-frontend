import { factorApi as factorServiceApi } from './factor';
import type { FactorApi } from './factorApi';
import { factorApi as factorDataApi } from './factorApi';
export { factorServiceApi, factorDataApi };
export type { FactorApi };
export const factorApi: {
  service: typeof factorServiceApi;
  data: typeof factorDataApi;
};
export * from './composables/factorsComposable';
