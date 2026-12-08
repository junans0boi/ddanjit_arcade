export const site = {
  name: "딴짓오락실",
  description: "쉬는 시간 5분, 모임에서 폰 하나로 하는 미니게임",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  operator: {
    brand: "STEADY TO VIVID STUDIO",
    name: "이준환",
    email: "steady2vivid@gmail.com",
  },
} as const;
