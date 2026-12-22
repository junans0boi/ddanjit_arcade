"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/Modal";
import { track } from "@/lib/analytics/track";
import type { CardSpec } from "@/lib/card/layout";
import { renderCard } from "@/lib/card/render";
import type { GameSlug } from "@/lib/games";
import { copyText } from "@/lib/share/clipboard";

export interface ShareActionsProps {
  /** 측정에 쓸 게임 이름 */
  slug: GameSlug;
  /** 결과 글 3~4줄. 주소는 넣지 않는다. 끝에 url이 한 줄로 붙는다. */
  text: string;
  /** "/kaltoe?d=12&s=14"처럼 사이트 안 주소. 도전 값을 실을 수 있다. */
  url: string;
  /** 있으면 "이미지로 저장"이 생긴다. */
  card?: CardSpec;
  /** 화면에 다른 주 단추가 있으면 참. 공유하기를 보조 단추로 그린다. */
  quiet?: boolean;
}

const isAbort = (error: unknown) => error instanceof DOMException && error.name === "AbortError";

/** 공유하기(기기 공유 창, 없으면 복사) · 글 복사 · 이미지로 저장 */
export function ShareActions({ slug, text, url, card, quiet = false }: ShareActionsProps) {
  const [message, setMessage] = useState("");
  const [manual, setManual] = useState<string | null>(null);
  const [showCard, setShowCard] = useState(false);

  const full = () => `${text}\n${new URL(url, window.location.origin).href}`;

  async function copy() {
    if (await copyText(full())) {
      setMessage("복사했어요. 단톡방에 붙여 넣으세요.");
      setManual(null);
      track("share", slug);
    } else {
      setMessage("복사가 막혀 있어요. 아래 글을 길게 눌러 복사해 주세요.");
      setManual(full());
    }
  }

  async function share() {
    if (navigator.share) {
      try {
        // url을 따로 넘기면 글을 버리는 앱이 있어 글 하나로 보낸다.
        await navigator.share({ text: full() });
        track("share", slug);
        return;
      } catch (error) {
        if (isAbort(error)) return;
      }
    }
    await copy();
  }

  return (
    <div className="flex flex-col gap-2.5">
      <button type="button" onClick={share} className={quiet ? "btn-secondary" : "btn-primary"}>
        공유하기
      </button>
      <div className={card ? "grid grid-cols-2 gap-2.5" : undefined}>
        <button type="button" onClick={copy} className="btn-secondary">
          글 복사
        </button>
        {card && (
          <button type="button" onClick={() => setShowCard(true)} className="btn-secondary">
            이미지로 저장
          </button>
        )}
      </div>
      <p className="min-h-6 text-center text-sm text-muted" aria-live="polite">
        {message}
      </p>
      {manual !== null && (
        <textarea
          readOnly
          rows={5}
          value={manual}
          aria-label="공유할 글"
          onFocus={(event) => event.target.select()}
          className="field"
        />
      )}
      {card && (
        <Modal
          open={showCard}
          onClose={() => setShowCard(false)}
          label="카드 이미지"
          className="m-auto max-h-[94dvh] w-[min(24rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl p-4"
        >
          <CardView card={card} slug={slug} onClose={() => setShowCard(false)} />
        </Modal>
      )}
    </div>
  );
}

/** 카드는 창을 열 때 기기 안에서 그린다. */
function CardView({ card, slug, onClose }: { card: CardSpec; slug: GameSlug; onClose: () => void }) {
  const [image, setImage] = useState<{ file: File; dataUrl: string } | "failed" | null>(null);
  const key = JSON.stringify(card);

  useEffect(() => {
    let cancelled = false;
    async function draw() {
      const canvas = await renderCard(JSON.parse(key) as CardSpec);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("failed to encode card");
      return {
        file: new File([blob], `ddanjit-${slug}.png`, { type: "image/png" }),
        // 인앱 브라우저의 "길게 눌러 저장"은 blob 주소보다 data 주소가 잘 된다.
        dataUrl: canvas.toDataURL("image/png"),
      };
    }
    draw().then(
      (result) => !cancelled && setImage(result),
      () => !cancelled && setImage("failed"),
    );
    return () => {
      cancelled = true;
    };
  }, [key, slug]);

  const ready = image !== null && image !== "failed" ? image : null;
  const canShare = ready !== null && navigator.canShare?.({ files: [ready.file] }) === true;

  async function shareImage() {
    if (!ready) return;
    try {
      await navigator.share({ files: [ready.file] });
      track("save", slug);
    } catch {
      // 닫았거나 막혔다. 이미지는 그대로 보이므로 길게 눌러 저장할 수 있다.
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid aspect-4/5 place-items-center overflow-hidden rounded-xl bg-surface">
        {ready ? (
          // eslint-disable-next-line @next/next/no-img-element -- 기기에서 만든 data 주소
          <img src={ready.dataUrl} alt={[card.eyebrow, card.title, card.score].filter(Boolean).join(", ")} />
        ) : (
          <p role="status" className="text-muted">
            {image === "failed" ? "이미지를 만들지 못했어요." : "그리는 중…"}
          </p>
        )}
      </div>
      <p className="text-center text-sm text-muted">이미지를 길게 눌러도 저장돼요.</p>
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={onClose} className="btn-secondary min-h-14">
          닫기
        </button>
        {canShare ? (
          <button type="button" onClick={shareImage} className="btn-primary">
            저장·보내기
          </button>
        ) : (
          <a
            href={ready?.dataUrl}
            download={ready?.file.name}
            aria-disabled={!ready}
            onClick={() => ready && track("save", slug)}
            className="btn-primary"
          >
            내려받기
          </a>
        )}
      </div>
    </div>
  );
}
