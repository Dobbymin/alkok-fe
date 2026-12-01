import type { Metadata } from "next";
import { SettingsPage } from "@/views/settings";

// 인증 페이지: 레이아웃의 revalidate로 ISR(public 캐시)이 되지 않게 한다.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "계정 설정",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <SettingsPage />;
}
