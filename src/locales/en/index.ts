import type { bn } from '../bn';

import * as app from './app';
import * as common from './common';
import * as guide from './guide';
import * as learn from './learn';
import * as life from './life';
import * as tools from './tools';
import * as track from './track';
import * as worship from './worship';

type SameShape<T> = { [K in keyof T]: T[K] extends string ? string : T[K] extends string[] ? string[] : SameShape<T[K]> };

/** Typed against the Bangla file, so a missing translation is a compile error. */
export const en: SameShape<typeof bn> = { ...common, ...worship, ...app, ...tools, ...learn, ...guide, ...life, ...track };
