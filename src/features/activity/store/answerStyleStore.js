import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const MIN_SIZE = 18
const MAX_SIZE = 32

// 주관식 답안의 글씨체와 크기(시안 px). 고른 값은 계속 유지한다.
export const useAnswerStyleStore = create(
  persist(
    (set) => ({
      font: 'Gaegu',
      size: 23,
      setFont: (font) => set({ font }),
      resize: (step) =>
        set(({ size }) => ({ size: Math.max(MIN_SIZE, Math.min(MAX_SIZE, size + step)) })),
    }),
    { name: 'pbs-answer-style' },
  ),
)
