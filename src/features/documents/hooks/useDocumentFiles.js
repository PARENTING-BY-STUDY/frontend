import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { getDocuments } from '../../../api/documentApi'
import { gameKeys } from '../../../hooks/useGame'
import { getDocumentStatus, retryDocument, uploadDocument } from '../api/documentsApi'

const POLL_MS = 2000

export const isWorking = (status) => status === 'QUEUED' || status === 'PROCESSING'

const statusKey = (documentId) => ['document-status', documentId]

// 처리 중인 자료가 있는 동안 목록을 다시 조회한다.
export function useDocumentList() {
  return useQuery({
    queryKey: gameKeys.documents,
    queryFn: getDocuments,
    refetchInterval: ({ state }) =>
      state.data?.documents.some(({ status }) => isWorking(status)) ? POLL_MS : false,
  })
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

// 처리에 실패한 자료마다 할 일을 조회한다. 결과는 { 자료 ID: 'RETRY' | 'REPLACE_FILE' }이다. (DOC-API-017)
// 목록 API(DOC-API-001)에는 실패했다는 상태만 있고 할 일(recoveryAction)이 없어서, 실패한 자료만 따로 물어본다.
export function useRecoveryActions(documents = []) {
  const failedIds = documents
    .filter(({ status }) => status === 'FAILED')
    .map(({ documentId }) => documentId)
  const results = useQueries({
    queries: failedIds.map((documentId) => ({
      queryKey: statusKey(documentId),
      queryFn: () => getDocumentStatus(documentId),
      // 같은 자료가 다시 실패하면 할 일이 바뀔 수 있어, 화면에 다시 나올 때마다 새로 조회한다.
      staleTime: 0,
    })),
  })
  return Object.fromEntries(
    failedIds.map((documentId, index) => {
      const { data, isError } = results[index]
      // 조회하지 못했으면 다시 시도할 수 있게 둔다. 할 수 없는 자료면 서버가 거절하고 이유를 알려 준다.
      const action = data?.status === 'FAILED' ? data.recoveryAction : isError ? 'RETRY' : undefined
      return [documentId, action]
    }),
  )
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
