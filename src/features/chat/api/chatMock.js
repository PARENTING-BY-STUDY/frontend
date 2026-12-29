// 서버가 주지 않는 대화 정보. 글은 시안의 예시다.
const HISTORY_LIMIT = 60
const storageKey = (gameId) => `pbs-chat:${gameId}`

// TODO(REL-API-002): 지난 대화와 휴식 칸의 남은 횟수를 돌려주는 조회가 필요하다.
// 그때까지 이 탭에서 나눈 대화만 기억한다.
export function readHistory(gameId) {
  return JSON.parse(sessionStorage.getItem(storageKey(gameId)) ?? '[]')
}

export function saveHistory(gameId, messages) {
  sessionStorage.setItem(storageKey(gameId), JSON.stringify(messages.slice(-HISTORY_LIMIT)))
}

const NEWS = {
  1: '첫눈 · 화롯가 이야기 모임',
  3: '학당 새 학기 · 봄 씨앗',
  5: '꽃 축제 · 견습 기사 선발',
  6: '보리 수확 · 장터 큰 장',
  7: '강가 물놀이 · 여름 소나기',
  9: '도서관 탑 공개일 · 사과 따기',
  12: '수확제 준비 · 광장 장식',
}

// TODO(REL-API-002): 이달의 마을 소식(news)
export const villageNewsOf = (month) => NEWS[month] ?? '장터 소문'

// TODO(REL-API-002): 딸이 먼저 거는 말(greeting)
export function greetingOf(emotion) {
  if (emotion === 'ANGRY') return '…왜. 할 말 있어?'
  if (emotion === 'DEPRESSED') return '아빠… 나 오늘 좀 힘들었어.'
  return '아빠, 왔어? 오늘 장터에서 신기한 거 봤어!'
}

// TODO(REL-API-002): 화제 카드를 고르면 딸이 하는 첫마디(topicOpening)
export function topicOpeningOf(topicCard, emotion) {
  switch (topicCard) {
    case 'VILLAGE_NEWS':
      return '아빠, 광장에 꽃 축제 천막 올라갔어! 견습 기사 언니가 선발전 나간대. 나 구경 가도 돼?'
    case 'FRIEND_STORY':
      return '오늘 소꿉친구 마루랑 싸웠어… 내 리본 빌려 가 놓고 잃어버렸대. 화내도 되는 거지?'
    case 'STUDY':
      return '아빠, 내가 퀴즈 내 볼게! 왜 같은 족 원소는 성질이 비슷할까?'
    default:
      return emotion === 'DEPRESSED'
        ? '요즘 계속 문제만 푸니까 머리가 무거워. 하루만 쉬면 안 돼?'
        : '나중에 뭐가 될지 가끔 생각해. 도서관 탑 할아버지처럼 마법 공부하는 것도 멋있고…'
  }
}
