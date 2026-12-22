/** 탭 제목 위장 옵션. 기본은 꺼짐이고 이 브라우저에만 저장한다. */

/** 위장에 쓰는 이름은 이 중립적인 이름 하나뿐이다. */
export const DISGUISE_TITLE = "문서1";

export const DISGUISE_KEY = "ddanjit:disguise";

export const parseDisguise = (data: unknown) => (typeof data === "boolean" ? data : null);
