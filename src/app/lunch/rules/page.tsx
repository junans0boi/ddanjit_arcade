import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { PolicyPage } from "@/components/PolicyPage";
import {
  MENU_MAX_LENGTH,
  MENUS_PER_BROWSER,
  MENUS_PER_ROOM,
  MIN_MENUS_TO_SPIN,
  ROOMS_PER_IP_PER_DAY,
} from "@/lib/lunch/rules";

export const metadata: Metadata = {
  title: "점심 메뉴 룰렛 하는 법",
  description: "방 만들기, 링크 공유, 메뉴 넣기, 룰렛 돌리기 방법과 제한을 안내합니다.",
  alternates: { canonical: "/lunch/rules" },
};

export default function LunchRulesPage() {
  return (
    <PolicyPage title="점심 메뉴 룰렛 하는 법">
      <p>
        <Link href="/lunch">점심 룰렛 방 만들기</Link>
      </p>

      <h2>순서</h2>
      <ul>
        <li>방을 만든 사람이 방장이에요.</li>
        <li>방장이 참가 링크를 보내면, 받은 사람은 로그인 없이 메뉴를 넣어요.</li>
        <li>메뉴가 {MIN_MENUS_TO_SPIN}개 이상 모이면 방장이 룰렛을 돌려요.</li>
        <li>결과는 서버가 정해서 모두에게 같은 메뉴가 보여요. 화면은 몇 초마다 새로 고쳐져요.</li>
      </ul>

      <h2>참가 링크와 관리 링크</h2>
      <ul>
        <li>참가 링크: 메뉴를 보고 넣을 수 있어요. 함께 먹을 사람에게 보내세요.</li>
        <li>관리 링크: 룰렛을 돌리고 방을 관리할 수 있어요. 나만 보관하세요.</li>
        <li>방을 만든 브라우저는 관리 키를 기억해요. 사이트 데이터를 지우면 관리 링크가 있어야 해요.</li>
        <li>관리 링크는 잃어버리면 다시 만들 수 없어요.</li>
      </ul>

      <h2>제한</h2>
      <ul>
        <li>
          방 하나에 메뉴 {MENUS_PER_ROOM}개, 브라우저 하나에 {MENUS_PER_BROWSER}개까지, 메뉴 이름은 {MENU_MAX_LENGTH}
          자까지예요.
        </li>
        <li>방은 같은 인터넷 주소에서 하루 {ROOMS_PER_IP_PER_DAY}개까지 만들 수 있어요.</li>
        <li>같은 이름의 메뉴는 한 번만 들어가요. 욕설이 있으면 저장되지 않아요.</li>
        <li>내가 넣은 메뉴는 내가 지우고, 방장은 어떤 메뉴든 지울 수 있어요.</li>
        <li>방과 메뉴는 만든 지 48시간 뒤 삭제되며 되돌릴 수 없어요.</li>
      </ul>
      <AdSlot />
    </PolicyPage>
  );
}
