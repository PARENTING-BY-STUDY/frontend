import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export const DEFAULT_DRAWER_HEIGHT = 340
export const MIN_DRAWER_HEIGHT = 200
export const MAX_DRAWER_HEIGHT = 640

const INITIAL_LOOK = {
  age: null,
  face: null,
  wear: null,
  hair: null,
  bag: null,
}

const clampHeight = (value) =>
  Math.max(MIN_DRAWER_HEIGHT, Math.min(MAX_DRAWER_HEIGHT, Math.round(value)))

let nextLogId = 1

// 개발 환경에서 개발자 계정이 여는 하단 디버그 서랍과 클라이언트 미리보기 상태
export const useDebugStore = create(
  persist(
    (set) => ({
      open: false,
      height: DEFAULT_DRAWER_HEIGHT,
      tab: 'state',
      look: { ...INITIAL_LOOK },
      slowNetwork: false,
      errorMode: 'off', // 'off' | 'screen' | 'action'
      previewStatus: null, // null | 'DEPRESSED' | 'ANGRY'
      previewEnding: null, // null | { job, grade, lockedJob? }
      snapshots: { 1: null, 2: null, 3: null },
      logs: [],

      setOpen: (open) => set({ open }),
      toggleOpen: () => set((state) => ({ open: !state.open })),
      setHeight: (height) => set({ height: clampHeight(height) }),
      setTab: (tab) => set({ tab }),

      setLook: (patch) => set((state) => ({ look: { ...state.look, ...patch } })),
      resetLook: () => set({ look: { ...INITIAL_LOOK } }),

      setSlowNetwork: (slowNetwork) => set({ slowNetwork }),
      setErrorMode: (errorMode) => set({ errorMode }),

      setPreviewStatus: (previewStatus) => set({ previewStatus }),
      clearPreviewStatus: () => set({ previewStatus: null }),

      setPreviewEnding: (previewEnding) => set({ previewEnding }),
      clearPreviewEnding: () => set({ previewEnding: null }),

      saveSnapshot: (slot, snapshot) =>
        set((state) => ({
          snapshots: { ...state.snapshots, [slot]: snapshot },
        })),

      addLog: (text, bad = false) =>
        set((state) => ({
          logs: [
            { id: nextLogId++, time: new Date().toLocaleTimeString(), text, bad },
            ...state.logs,
          ].slice(0, 80),
        })),
      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: 'pbs-debug',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ open, height, tab, snapshots }) => ({ open, height, tab, snapshots }),
    },
  ),
)
