import { describe, expect, it } from 'vitest';

import { amalProgress, stepTarget, TARGET_CHOICES } from '@/features/amal/progress';
import amal, { addAmal, ADHKAR, AMAL_IDS, AMAL_MAX, amalInitial, resetAmal, setAmalTarget, toggleAmal, type AmalState } from '@/features/amal/slice';
import { countCategory } from '@/features/dua/data';
import { schemas } from '@/store/schema';

const date = '2026-12-31';
const run = (...actions: Parameters<typeof amal>[1][]) => actions.reduce<AmalState>((s, a) => amal(s, a), amalInitial);
const of = (s: AmalState, id: string) => amalProgress(s, date).find((a) => a.id === id)!;

describe('daily worship targets', () => {
  it('completes when the count reaches the target, and not before', () => {
    let s = run(addAmal({ date, id: 'durood', by: 9 }));
    expect(of(s, 'durood')).toMatchObject({ count: 9, target: 10, done: false, part: 0.9 });
    s = amal(s, addAmal({ date, id: 'durood', by: 1 }));
    expect(of(s, 'durood')).toMatchObject({ count: 10, done: true, reached: true });
    s = amal(s, addAmal({ date, id: 'durood', by: 5 }));
    expect(s.log[date]).toEqual(['durood']);
    s = amal(s, addAmal({ date, id: 'durood', by: -6 }));
    expect(of(s, 'durood')).toMatchObject({ count: 9, done: false });
  });

  it('settles today again when the target changes, and leaves earlier days alone', () => {
    const before = '2026-12-30';
    const s = run(addAmal({ date: before, id: 'durood', by: 10 }), addAmal({ date, id: 'durood', by: 10 }), setAmalTarget({ date, id: 'durood', target: 100 }));
    expect(of(s, 'durood').done).toBe(false);
    expect(s.log[before]).toEqual(['durood']);
    expect(of(amal(s, setAmalTarget({ date, id: 'durood', target: 7 })), 'durood').done).toBe(true);
  });

  it('keeps a tick made by hand whatever the count and target are', () => {
    const s = run(addAmal({ date, id: 'istighfar', by: 40 }), toggleAmal({ date, id: 'istighfar' }), setAmalTarget({ date, id: 'istighfar', target: 300 }), addAmal({ date, id: 'istighfar', by: 1 }));
    expect(of(s, 'istighfar')).toMatchObject({ count: 41, done: true, part: 1, reached: false });
    // Taking the tick away brings the count back.
    expect(of(amal(s, toggleAmal({ date, id: 'istighfar' })), 'istighfar')).toMatchObject({ count: 41, done: false });
  });

  it('starts again from zero, and never leaves the limits', () => {
    const s = run(addAmal({ date, id: 'quran', by: -3 }), addAmal({ date, id: 'morning', by: 500 }), setAmalTarget({ date, id: 'quran', target: 0 }), setAmalTarget({ date, id: 'evening', target: 9999 }));
    expect(of(s, 'morning')).toMatchObject({ count: ADHKAR, done: true });
    expect(s.targets).toMatchObject({ quran: 1, evening: ADHKAR });
    expect(of(amal(s, resetAmal({ date, id: 'morning' })), 'morning')).toMatchObject({ count: 0, done: false });
  });

  it('matches the number of morning duas, and offers only possible targets', () => {
    expect(ADHKAR).toBe(countCategory('morning'));
    expect(ADHKAR).toBe(countCategory('evening'));
    for (const id of AMAL_IDS) for (const n of TARGET_CHOICES[id]) expect(n).toBeLessThanOrEqual(AMAL_MAX[id]);
    expect([stepTarget('durood', 50, 1), stepTarget('durood', 50, -1), stepTarget('durood', 1000, 1), stepTarget('durood', 5, -1)]).toEqual([100, 33, 1000, 5]);
  });

  it('opens an older save with its ticks, and repairs damaged targets', () => {
    expect(schemas.amal.parse({ log: { [date]: ['quran'] } })).toEqual({ ...amalInitial, log: { [date]: ['quran'] } });
    expect(schemas.amal.parse({ log: {}, counts: { [date]: { durood: 5 } }, targets: { durood: 0, quran: 4 } })).toEqual({ log: {}, counts: { [date]: { durood: 5 } }, targets: { ...amalInitial.targets, quran: 4 } });
  });
});
