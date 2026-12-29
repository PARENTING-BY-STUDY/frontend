import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getDocuments } from '../../../api/documentApi'
import { gameKeys } from '../../../hooks/useGame'
import { getDocumentStatus, retryDocument, uploadDocument } from '../api/documentsApi'
import { deleteDocument, withoutRemoved } from '../api/documentsMock'

const POLL_MS = 2000

export const isWorking = (status) => status === 'QUEUED' || status === 'PROCESSING'

const statusKey = (documentId) => ['document-status', documentId]

// 처리 중인 자료가 있는 동안 목록을 다시 조회한다.
export function useDocumentList() {
  const query = useQuery({
    queryKey: gameKeys.documents,
    queryFn: getDocuments,
    refetchInterval: ({ state }) =>
      state.data?.documents.some(({ status }) => isWorking(status)) ? POLL_MS : false,
  })
  return { ...query, data: query.data && withoutRemoved(query.data) }
}

// READY나 FAILED가 되면 조회를 멈춘다.
export function useDocumentStatus(documentId) {
  return useQuery({
    queryKey: statusKey(documentId),
    queryFn: () => getDocumentStatus(documentId),
    enabled: Boolean(documentId),
    refetchInterval: ({ state }) => (isWorking(state.data?.status) ? POLL_MS : false),
  })
}

function useRefreshSubjects() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: gameKeys.documents })
    queryClient.invalidateQueries({ queryKey: gameKeys.game })
  }
}

export function useUploadDocument() {
  const refresh = useRefreshSubjects()
  return useMutation({ mutationFn: uploadDocument, onSettled: refresh })
}

export function useDeleteDocument() {
  const refresh = useRefreshSubjects()
  return useMutation({ mutationFn: deleteDocument, onSettled: refresh })
}

export function useRetryDocument() {
  const queryClient = useQueryClient()
  const refresh = useRefreshSubjects()
  return useMutation({
    mutationFn: retryDocument,
    onSuccess: ({ documentId, status }) => {
      queryClient.setQueryData(statusKey(documentId), (current) => ({
        ...current,
        documentId,
        status,
        curriculum: null,
      }))
    },
    onSettled: (_data, _error, { documentId }) => {
      refresh()
      return queryClient.invalidateQueries({ queryKey: statusKey(documentId) })
    },
  })
}
