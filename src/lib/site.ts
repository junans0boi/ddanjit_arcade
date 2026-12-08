/** 사이트 공통 상수. 서버와 브라우저 모두에서 쓴다. */
export const SITE_NAME = "딴짓오락실";

export const SITE_DESCRIPTION = "쉬는 시간 5분, 모임에서 폰 하나로 하는 미니게임";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

/** 화면·카드에 적는 짧은 주소 */
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

/** 운영 브랜드는 등록된 법인이 아니다. 법인처럼 표기하지 않는다. */
export const OPERATOR = {
  name: "이준환",
  brand: "STEADY TO VIVID STUDIO",
  homepage: "steady2vivid.kro.kr",
  email: "steady2vivid@gmail.com",
} as const;
