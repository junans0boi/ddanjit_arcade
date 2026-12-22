"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const MARK = "ddanjitGuard";

/**
 * guard가 참인 동안 나가려 하면 leaving에 갈 곳을 담는다. 화면은 이 값이 있으면 확인 창을 띄운다.
 *
 * 뒤로 가기는 막을 수 없어서 같은 주소를 방문 기록에 하나 더 쌓아 둔다. 뒤로 가면 그 기록만 빠지므로
 * 게임은 그대로 있고, 그때 다시 쌓고 묻는다. guard가 꺼진 뒤의 뒤로 가기는 한 칸 더 보내 준다.
 */
export function useExitGuard(guard: boolean) {
  const router = useRouter();
  const [leaving, setLeaving] = useState<string | null>(null);
  const armed = useRef(false);

  useEffect(() => {
    // Next가 쓰는 state를 그대로 복사해야 라우터가 같은 화면으로 안다.
    const arm = () => {
      window.history.pushState({ ...window.history.state, [MARK]: true }, "", window.location.href);
      armed.current = true;
    };
    // 새로고침하면 지난 화면의 표시가 기록에 남는다. 지우지 않으면 첫 뒤로 가기를 앞으로 가기로 잘못 안다.
    if (!armed.current && window.history.state?.[MARK]) {
      window.history.replaceState({ ...window.history.state, [MARK]: undefined }, "", window.location.href);
    }
    if (guard && !armed.current) arm();

    const onPopState = (event: PopStateEvent) => {
      if (event.state?.[MARK]) {
        armed.current = true;
        return;
      }
      if (!armed.current) return;
      armed.current = false;
      if (guard) {
        arm();
        setLeaving("/");
      } else {
        window.history.back();
      }
    };
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    // 푸터처럼 게임 밖에 있는 앱 안 링크. 앱 안 이동에는 beforeunload가 뜨지 않는다.
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="/"]') : null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      event.preventDefault();
      setLeaving(link.getAttribute("href"));
    };

    window.addEventListener("popstate", onPopState);
    if (guard) {
      window.addEventListener("beforeunload", onBeforeUnload);
      document.addEventListener("click", onClick, true);
    }
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [guard]);

  return {
    leaving: guard ? leaving : null,
    /** 링크의 onClick. 막아야 하면 이동을 멈추고 묻는다. */
    onLinkClick: (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (!guard) return;
      event.preventDefault();
      setLeaving(href);
    },
    stay: () => setLeaving(null),
    leave: () => {
      // 더 쌓아 둔 기록을 갈 곳으로 바꾼다.
      if (leaving) router.replace(leaving);
    },
  };
}
