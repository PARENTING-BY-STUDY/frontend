import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteArchivedNote,
  deleteKeptCard,
  enterSubtopic,
  getArchivedNote,
  getArchivedNotes,
  getKeptCards,
  getNote,
} from '../api/noteApi'

const keys = {
  note: ['note'],
  archivedList: ['archived-notes'],
  archived: ['archived-note'],
  cards: ['flashcard-box'],
}

export function useNote(gameId, documentId) {
  return useQuery({
    queryKey: [...keys.note, gameId, documentId],
    queryFn: () => getNote(gameId, documentId),
    enabled: Boolean(gameId && documentId),
  })
}

export function useEnterSubtopic() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: enterSubtopic,
    onSuccess: ({ newlyAdded }) =>
      newlyAdded ? queryClient.invalidateQueries({ queryKey: keys.note }) : undefined,
  })
}

export function useArchivedNotes() {
  return useQuery({ queryKey: keys.archivedList, queryFn: getArchivedNotes })
}

export function useArchivedNote(archivedNoteId) {
  return useQuery({
    queryKey: [...keys.archived, archivedNoteId],
    queryFn: () => getArchivedNote(archivedNoteId),
    enabled: Boolean(archivedNoteId),
  })
}

// 보관된 노트 한 권을 지운다. 다른 창에서 먼저 지워 이미 없는 노트(404)면 지운 것과 같으므로 성공으로 본다.
async function removeArchivedNote(archivedNoteId) {
  try {
    await deleteArchivedNote(archivedNoteId)
  } catch (error) {
    // 그 밖의 오류는 그대로 던져 삭제 창에 '다시 시도'를 보여 준다.
    if (error.businessCode !== 'ARCHIVED_NOTE_NOT_FOUND') throw error
  }
}

// 보관된 노트 삭제(DOC-API-009)
export function useDeleteArchivedNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: removeArchivedNote,
    // 목록을 다 불러올 때까지 기다리므로 그동안 isPending이 true로 남아 삭제 버튼이 잠긴다.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.archivedList }),
  })
}

export function useKeptCards() {
  return useQuery({ queryKey: keys.cards, queryFn: getKeptCards })
}

// 보관 카드 한 장을 지운다. 다른 창에서 먼저 지워 이미 없는 카드(404)면 지운 것과 같으므로 성공으로 본다.
async function removeKeptCard(cardId) {
  try {
    await deleteKeptCard(cardId)
  } catch (error) {
    // 그 밖의 오류는 그대로 던져 화면에 '다시 시도'를 보여 준다.
    if (error.businessCode !== 'FLASHCARD_NOT_FOUND') throw error
  }
}

// 보관 카드 삭제(DOC-API-006)
export function useDeleteKeptCard() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: removeKeptCard,
    // 보관함 목록을 다시 불러와 지운 카드를 화면에서 없앤다.
    // 목록을 다 불러올 때까지 기다리므로 그동안 isPending이 true로 남아 삭제 버튼이 잠긴다.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.cards }),
  })
}
