/** 사이트 공통 상수. 서버와 브라우저 모두에서 쓴다. */
export const SITE_NAME = "딴짓오락실";

export const SITE_DESCRIPTION = "하루 한 판, 칼퇴하고 가세요. 직장인을 위한 무료 웹 오락실";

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

/** 페이지가 openGraph를 따로 적으면 레이아웃의 값이 통째로 바뀐다. 공통 값을 함께 펼쳐 쓴다. */
export const OPEN_GRAPH = { siteName: SITE_NAME, locale: "ko_KR", type: "website" } as const;
