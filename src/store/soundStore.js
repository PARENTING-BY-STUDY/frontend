import { create } from 'zustand'

// 음량 0이 그 소리의 음소거다. last는 다시 켤 때 돌아갈 음량
export const useSoundStore = create((set) => ({
  bgm: 70,
  sfx: 80,
  last: { bgm: 70, sfx: 80 },
  setVolume: (kind, volume) =>
    set(({ last }) => ({
      [kind]: volume,
      last: volume > 0 ? { ...last, [kind]: volume } : last,
    })),
  toggle: (kind) => set((state) => ({ [kind]: state[kind] > 0 ? 0 : state.last[kind] })),
}))
