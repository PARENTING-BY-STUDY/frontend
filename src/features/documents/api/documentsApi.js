import { client } from '../../../api/client'

const keyHeader = (idempotencyKey) => ({ headers: { 'Idempotency-Key': idempotencyKey } })

// DOC-API-012: 접수 결과 { documentId, status, statusUrl, restored }
export async function uploadDocument({ idempotencyKey, file }) {
  const form = new FormData()
  form.append('file', file)
  const { data } = await client.post('/v1/documents', form, keyHeader(idempotencyKey))
  return data
}

// DOC-API-003
export async function retryDocument({ idempotencyKey, documentId }) {
  const { data } = await client.post(
    `/v1/documents/${documentId}/retries`,
    undefined,
    keyHeader(idempotencyKey),
  )
  return data
}

// DOC-API-017
export async function getDocumentStatus(documentId) {
  const { data } = await client.get(`/v1/documents/${documentId}`)
  return data
}
