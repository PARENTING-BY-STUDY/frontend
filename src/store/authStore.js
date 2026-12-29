import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

// 토큰은 sessionStorage에 두어 새로고침해도 유지하고, 탭을 닫으면 지운다.
export const useAuthStore = create(
  persist(
    (set) => ({
      accessToken: null,
      email: null, // 로그인한 이메일. 개발자 계정인지 볼 때 쓴다.
      endedBy: null, // 세션이 끊긴 이유(businessCode). 로그인 화면 안내에 쓴다.
      startSession: (accessToken, email) => set({ accessToken, email, endedBy: null }),
      endSession: (businessCode = null) =>
        set({ accessToken: null, email: null, endedBy: businessCode }),
      clearEndedBy: () => set({ endedBy: null }),
    }),
    {
      name: 'pbs-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ accessToken, email }) => ({ accessToken, email }),
    },
  ),
)
