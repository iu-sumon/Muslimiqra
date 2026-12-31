import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface LearningState {
  /** Finished lessons, by id. */
  done: string[];
  /** Saved hadiths of the forty, by number. */
  hadiths: number[];
  /** Prayer guide topics marked as learnt. */
  topics: string[];
  /** Best result of the mixed review, as a percentage. */
  best: number;
}

export const learningInitial: LearningState = { done: [], hadiths: [], topics: [], best: 0 };

const slice = createSlice({
  name: 'learning',
  initialState: learningInitial,
  reducers: {
    finishLesson(state, { payload }: PayloadAction<string>) {
      if (!state.done.includes(payload)) state.done.push(payload);
    },
    toggleHadith(state, { payload }: PayloadAction<number>) {
      state.hadiths = state.hadiths.includes(payload) ? state.hadiths.filter((n) => n !== payload) : [...state.hadiths, payload];
    },
    toggleTopic(state, { payload }: PayloadAction<string>) {
      state.topics = state.topics.includes(payload) ? state.topics.filter((id) => id !== payload) : [...state.topics, payload];
    },
    recordReview(state, { payload }: PayloadAction<number>) {
      state.best = Math.max(state.best, payload);
    },
  },
});

export const { finishLesson, toggleHadith, toggleTopic, recordReview } = slice.actions;
export default slice.reducer;
