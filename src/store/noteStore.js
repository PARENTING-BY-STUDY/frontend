import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// 과목마다 마지막으로 읽은 소주제. 새 정리 노트 표시에 쓴다.
// 읽음 여부를 주는 API가 없어 이 브라우저에만 저장한다.
export const useNoteStore = create(
  persist(
    (set) => ({
      readSubtopics: {}, // { [documentId]: subtopicId }
      markRead: (documentId, subtopicId) =>
        set(({ readSubtopics }) => ({
          readSubtopics: { ...readSubtopics, [documentId]: subtopicId },
        })),
    }),
    { name: 'pbs-note' },
  ),
)
