"use strict";

const participants = {
  minsoo: { name: "minsoo0314", initial: "m" },
  joonkyu: { name: "187.joonkyu", initial: "j" },
};

const messages = [
  { speaker: "minsoo", text: "야 너 지금 혼자냐", delay: 0 },
  { speaker: "minsoo", text: "릴스를 보냈습니다 · 벨벳제로 리안 컴백 직캠", delay: 2500 },
  { speaker: "joonkyu", text: "잠깐만 저게 무대 의상이야 잠옷이야", delay: 3700 },
  { speaker: "minsoo", text: "씨발 셔츠에 단추 하나 남았는데 안무가 보이냐", delay: 2800 },
  { speaker: "joonkyu", text: "너 안무 본 척도 안 하네 ㅋㅋㅋ", delay: 3900 },
  { speaker: "joonkyu", text: "릴스를 보냈습니다 · 배우 윤태결 욕조 화보 비하인드", delay: 5100 },
  { speaker: "minsoo", text: "미친놈아 니가 더 야한 거 보내잖아", delay: 4200 },
  { speaker: "joonkyu", text: "화보래", delay: 1900 },
  { speaker: "joonkyu", text: "근데 소리는 끄고 봐", delay: 980 },
  { speaker: "minsoo", text: "야 그 얘기를 먼저 했어야지 씨발", delay: 3200 },
  { speaker: "minsoo", text: "릴스를 보냈습니다 · 시상식 뒤풀이 셔츠 탈의 챌린지", delay: 4200 },
  { speaker: "minsoo", text: "아 이건 잘못 보냄", delay: 1100 },
  { speaker: "minsoo", text: "보지마 제발", delay: 860 },
  { speaker: "joonkyu", text: "너 잘못 보낸 거 전부 같은 배우임", delay: 4200 },
  { speaker: "minsoo", text: "아 진짜 좆됐네 ㅋㅋ", delay: 3000 },
  { speaker: "joonkyu", text: "근데 두 번째 거 다시 보내봐", delay: 7500 },
  { speaker: "minsoo", text: "릴스를 보냈습니다.", delay: 1200 },
];

showNotificationWork({
  title: "404:dm",
  appName: "Instagram",
  soundUrl: "/mobile/4/dm.mp3",
  varySound: false,
  participants,
  messages,
});
