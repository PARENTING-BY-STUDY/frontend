const RULE = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[\p{P}\p{S}]).{8,20}$/su

// 8~20자, 영문 대문자·소문자·숫자·특수문자 포함(AUTH-API-001)
export const isValidPassword = (password) => RULE.test(password)
