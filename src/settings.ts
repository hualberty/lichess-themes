import { storage } from '#imports';
import type { MappingOptions } from './mapping';

export const enabled = storage.defineItem<boolean>('local:enabled', { fallback: true });
export const themeId = storage.defineItem<string>('local:themeId', { fallback: 'serika_dark' });
export const good = storage.defineItem<MappingOptions['good']>('local:good', { fallback: 'theme' });
