import { client } from './client'

// DOC-API-001
export async function getDocuments() {
  const { data } = await client.get('/v1/documents')
  return data
}
