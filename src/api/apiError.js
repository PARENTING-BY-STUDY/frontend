// 서버 오류 { statusCode, businessCode, message, fieldErrors? }를 화면에서 쓰는 한 가지 모양으로 바꾼다.
export class ApiError extends Error {
  constructor({ statusCode, businessCode, message, fieldErrors }, cause) {
    super(message, { cause })
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.businessCode = businessCode
    this.fieldErrors = fieldErrors ?? []
  }

  // 같은 요청을 다시 보내면 풀릴 수 있는 오류(연결 끊김, 5xx)
  get retryable() {
    return this.statusCode === null || this.statusCode >= 500
  }
}

export function toApiError(error) {
  const { response } = error
  if (!response) {
    return new ApiError(
      { statusCode: null, businessCode: null, message: '서버에 연결할 수 없습니다.' },
      error,
    )
  }
  const body = response.data
  return new ApiError(
    {
      statusCode: response.status,
      businessCode: body?.businessCode ?? null,
      message: body?.message ?? '요청을 처리하지 못했습니다.',
      fieldErrors: body?.fieldErrors,
    },
    error,
  )
}
