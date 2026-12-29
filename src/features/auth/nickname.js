// 닉네임 규칙 검사. 문제가 없으면 빈 문자열
export function nicknameError(value) {
  const nickname = value.trim()
  if (!nickname) return '닉네임 입력'
  if (nickname.length < 2 || nickname.length > 16)
    return '닉네임은 앞뒤 공백 제외 2~16자로 입력해 주세요.'
  return ''
}
