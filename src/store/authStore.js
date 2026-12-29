import { create } from 'zustand'

// TODO: 새로고침 뒤에도 로그인을 유지할지(토큰 저장 위치) 정해지면 여기만 바꾼다. 지금은 메모리에만 둔다.
export const useAuthStore = create((set) => ({
  accessToken: null,
  endedBy: null, // 세션이 끊긴 이유(businessCode). 로그인 화면 안내에 쓴다.
  startSession: (accessToken) => set({ accessToken, endedBy: null }),
  endSession: (businessCode) => set({ accessToken: null, endedBy: businessCode }),
}))
