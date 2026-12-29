import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { isDeveloper } from '../utils/developer'

export const SPEEDS = [1, 2, 4]

// 개발자 계정이 고르는 연출 배속
export const usePaceStore = create(
  persist((set) => ({ speed: 1, setSpeed: (speed) => set({ speed }) }), {
    name: 'pbs-pace',
    storage: createJSONStorage(() => sessionStorage),
    partialize: ({ speed }) => ({ speed }),
  }),
)

// 연출을 기다리는 시간. 문제의 제한 시간과 서버를 다시 조회하는 간격에는 쓰지 않는다.
export const pace = (ms) => (isDeveloper() ? ms / usePaceStore.getState().speed : ms)
