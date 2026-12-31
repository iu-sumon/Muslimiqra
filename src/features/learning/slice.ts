import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface LearningState {
  /** Finished lessons, by id. */
  done: string[];
}

export const learningInitial: LearningState = { done: [] };

const slice = createSlice({
  name: 'learning',
  initialState: learningInitial,
  reducers: {
    finishLesson(state, { payload }: PayloadAction<string>) {
      if (!state.done.includes(payload)) state.done.push(payload);
    },
  },
});

export const { finishLesson } = slice.actions;
export default slice.reducer;
