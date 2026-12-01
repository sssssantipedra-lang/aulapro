import { mergeConfig, type ConfigEnv, type UserConfig } from 'vite';
import base from './vite.config';
// Temporal (corrector de «¡Al cajón!»): sin recargas cuando otros cambian archivos
export default (env: ConfigEnv) => mergeConfig((base as (e: ConfigEnv) => UserConfig)(env), { server: { hmr: false, watch: { ignored: ['**/*'] } } });
