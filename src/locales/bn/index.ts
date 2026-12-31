import * as app from './app';
import * as common from './common';
import * as guide from './guide';
import * as learn from './learn';
import * as life from './life';
import * as tools from './tools';
import * as track from './track';
import * as worship from './worship';

export const bn = { ...common, ...worship, ...app, ...tools, ...learn, ...guide, ...life, ...track };
