import { TOPIC_IDS, TOPICS } from './data';

const ALL = TOPIC_IDS.flatMap((topic) => TOPICS[topic].choose.map((point) => ({ topic, point })));

/** A different good habit each day. 7 shares no factor with the length, so topics change daily too. */
export const pointOfTheDay = (seed: number) => ALL[(seed * (ALL.length % 7 ? 7 : 11)) % ALL.length]!;
