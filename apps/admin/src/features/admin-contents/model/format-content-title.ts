// "ABC (가나다)" → "가나다 (ABC)". 저장값은 그대로 두고 관리자 표시만 바꾼다.
// 앞부분: 영문자로 시작, 괄호 없음 ("Google 공식 GA4 MCP"처럼 한글 섞여도 허용).
const ENGLISH_FIRST_TITLE = /^([A-Za-z][^()]*) \(([^()]*[가-힣][^()]*)\)$/;

export const formatContentTitle = (title: string) =>
  title.replace(ENGLISH_FIRST_TITLE, "$2 ($1)");
