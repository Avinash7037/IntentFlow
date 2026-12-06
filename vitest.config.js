import {defineConfig} from 'vitest/config';
export default defineConfig({test:{include:['tests/provider.spec.js'],environment:'node',restoreMocks:true,unstubEnvs:true,unstubGlobals:true}});
