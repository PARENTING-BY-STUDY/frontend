// 종목 표. 순서와 그림은 시안과 같다. path는 경기 화면 주소, max는 점수 막대가 가득 차는 점수
export const EVENTS = {
  SPEED_BINGO: {
    name: '스피드 빙고',
    stat: '지식',
    color: 'var(--stat-know)',
    icon: 'IC-40',
    path: '/festival/speed-bingo',
    max: 2,
  },
  PINPOINT: {
    name: '핀포인트',
    stat: '논리',
    color: 'var(--stat-logic)',
    icon: 'IC-41',
    path: '/festival/pinpoint',
    max: 2,
  },
  SPEED_BELL: {
    name: '스피드벨',
    stat: '순발력',
    color: 'var(--stat-quick)',
    icon: 'IC-42',
    path: '/festival/speed-bell',
    max: 5,
  },
  WORD_PUZZLE: {
    name: '워드 퍼즐',
    stat: '감수성',
    color: 'var(--stat-sense)',
    icon: 'IC-43',
    path: '/festival/word-puzzle',
    max: 2,
  },
}

export const ROUNDS = {
  QUARTER_FINAL: { name: '8강', line: '첫 경기. 긴장하지 말자.' },
  SEMI_FINAL: { name: '4강', line: '4강… 여기서부턴 다 강해.' },
  FINAL: { name: '결승', line: '결승이야. 이것만 이기면 우승.' },
}

export const PLACES = {
  CHAMPION: {
    name: '우승',
    bracketLine: '우승이다…! 끝까지 혼자 해냈어.',
    resultLine: '우승 트로피, 내 방 선반에 올려 둘 거야.',
  },
  RUNNER_UP: {
    name: '준우승',
    bracketLine: '결승까지 왔는데… 분해. 내년엔 꼭.',
    resultLine: '내년엔 꼭 우승한다.',
  },
  SEMI_FINAL_OUT: {
    name: '4강 탈락',
    bracketLine: '여기서 끝이라니. 노트 다시 볼 거야.',
    resultLine: '내년엔 결승까지 간다.',
  },
  QUARTER_FINAL_OUT: {
    name: '8강 탈락',
    bracketLine: '여기서 끝이라니. 노트 다시 볼 거야.',
    resultLine: '내년엔 결승까지 간다.',
  },
}

// 경기에서 졌을 때의 성적
export const PLACE_BY_LOST_ROUND = {
  QUARTER_FINAL: 'QUARTER_FINAL_OUT',
  SEMI_FINAL: 'SEMI_FINAL_OUT',
  FINAL: 'RUNNER_UP',
}
