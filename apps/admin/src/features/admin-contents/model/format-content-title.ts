// "ABC (가나다)" → "가나다 (ABC)". 저장값은 그대로 두고 관리자 표시만 바꾼다.
const ENGLISH_FIRST_TITLE = /^([^가-힣]+) \(([^()]*[가-힣][^()]*)\)$/;

export const formatContentTitle = (title: string) =>
  title.replace(ENGLISH_FIRST_TITLE, "$2 ($1)");
