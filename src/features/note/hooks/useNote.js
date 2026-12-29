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

export function useDeleteArchivedNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteArchivedNote,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.archivedList }),
  })
}

export function useKeptCards() {
  return useQuery({ queryKey: keys.cards, queryFn: getKeptCards })
}

export function useDeleteKeptCard() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteKeptCard,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.cards }),
  })
}
