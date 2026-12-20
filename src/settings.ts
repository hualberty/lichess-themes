import { storage } from '#imports';
import type { BoardStyle } from './board';
import type { MappingOptions } from './mapping';
import type { PieceStyle } from './pieces';

export const enabled = storage.defineItem<boolean>('local:enabled', { fallback: true });
export const themeId = storage.defineItem<string>('local:themeId', { fallback: 'serika_dark' });
export const good = storage.defineItem<MappingOptions['good']>('local:good', { fallback: 'theme' });
export const matchBoard = storage.defineItem<boolean>('local:matchBoard', { fallback: true });
export const boardStyle = storage.defineItem<BoardStyle>('local:boardStyle', { fallback: 'neutral' });
export const matchPieces = storage.defineItem<boolean>('local:matchPieces', { fallback: true });
export const pieceStyle = storage.defineItem<PieceStyle>('local:pieceStyle', { fallback: 'theme' });
