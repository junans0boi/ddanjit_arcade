"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { finishGame, useAttendance } from "@/components/attendance/attendance";
import { StampLine } from "@/components/attendance/StampLine";
import { Icon } from "@/components/Icon";
import { Person } from "@/components/office";
import { ShareActions } from "@/components/ShareActions";
import { track } from "@/lib/analytics/track";
import { gameOf } from "@/lib/games";
import { addAnswer, type Answer, questionOf, reactionOf, shareText, type Side } from "@/lib/nunchi/nunchi";
import { kstDate } from "@/lib/time";
import styles from "./nunchi.module.css";
import { SIDE } from "./sides";
import { changeNunchi, type SendStatus, useSend } from "./useNunchi";

const SIDES: Side[] = ["a", "b"];

/** 단계가 바뀐 직후의 누름은 앞 단계를 두 번 누른 것으로 본다. */
const DOUBLE_TAP_MS = 350;

/** 오늘 질문: 고르기 → 다수 예측 → 기다리기. 날짜가 바뀌면 key로 새로 시작한다. roomy는 위에 어제 결과가 없을 때, afterDone은 답한 뒤에 끼워 넣는 것 */
export function Today({
  day,
  answer,
  roomy,
  afterDone,
}: {
  day: string;
  answer: Answer | null;
  roomy: boolean;
  afterDone?: React.ReactNode;
}) {
  const question = questionOf(day);
  const [choice, setChoice] = useState<Side | null>(null);
  const [dayOver, setDayOver] = useState(false);
  const { status, send } = useSend();
  const attendance = useAttendance();
  const started = useRef(false);
  const steppedAt = useRef(-Infinity);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = answer ? "done" : choice ? "guess" : "choose";
  const shownStep = useRef(step);

  // 누른 단추가 사라지므로 초점을 새 단계의 제목으로 옮긴다.
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    heading.current?.focus({ preventScroll: step !== "done" });
  }, [step]);

  function press(side: Side, time: number) {
    if (time - steppedAt.current < DOUBLE_TAP_MS) return;
    // 화면의 날짜는 자정 뒤 몇 초 늦게 바뀔 수 있다.
    if (kstDate() !== day) {
      setDayOver(true);
      return;
    }
    if (!choice) {
      steppedAt.current = time;
      if (!started.current) track("start", "nunchi");
      started.current = true;
      setChoice(side);
      return;
    }
    changeNunchi((state) => addAnswer(state, day, choice, side));
    finishGame("nunchi");
    void send({ day, choice, guess: side });
  }

  if (answer) {
    const reaction = reactionOf(answer);
    const escaped = attendance?.doneToday.includes("kaltoe") !== false;
    return (
      <section key="done" aria-labelledby="today-title" className={`flex flex-col gap-5 ${styles.step}`}>
        <div>
          <p className="text-muted">{question.text}</p>
          <h2 ref={heading} tabIndex={-1} id="today-title" className="mt-1 font-display text-3xl outline-none">
            {reaction.title}
          </h2>
          <p>{reaction.line}</p>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          <Pick label="내 답" text={question[answer.choice]} side={answer.choice} people={1} />
          <Pick label="다수 예측" text={question[answer.guess]} side={answer.guess} people={3} />
        </dl>
        <SendNotice answer={answer} status={status} onRetry={() => void send(answer)} />
        {afterDone}
        <div>
          <p className="mb-2.5 text-center">옆 사람은 뭘 고를까요?</p>
          <ShareActions slug="nunchi" text={shareText(question)} url="/nunchi" />
        </div>
        <StampLine />
        {!escaped && gameOf("kaltoe").open && (
          <Link href="/kaltoe" className="flex min-h-11 items-center justify-between gap-2">
            기다리는 동안 칼퇴 한 판 할까요?
            <Icon name="arrow" />
          </Link>
        )}
      </section>
    );
  }

  return (
    <section key={step} aria-labelledby="today-title" className={`flex flex-col gap-4 ${choice ? styles.step : ""}`}>
      <div>
        <p className="text-muted">{choice ? question.text : "오늘 질문"}</p>
        <h2 ref={heading} tabIndex={-1} id="today-title" className="mt-1 font-display text-[27px] leading-snug outline-none">
          {choice ? "다수는 뭘 골랐을까요?" : question.text}
        </h2>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {SIDES.map((side) => (
          <button
            key={side}
            type="button"
            onClick={(event) => press(side, event.timeStamp)}
            style={{ background: SIDE[side].face }}
            className={`flex ${roomy ? "min-h-40" : "min-h-24"} lg:min-h-48 lg:flex-col cursor-pointer items-end gap-2 overflow-hidden rounded-2xl pl-5 text-left text-ink transition-transform duration-150 active:scale-[0.98]`}
          >
            <span className="flex-1 self-center py-3 lg:self-start lg:pt-5 lg:pr-5 font-display text-2xl leading-tight">
              {question[side]}
              {choice === side && <span className="block font-sans text-sm">내가 고른 답</span>}
            </span>
            <Group side={side} people={choice ? 3 : 1} className={`mr-3 lg:h-24 ${choice ? "h-16" : roomy ? "h-28" : "h-20"}`} />
          </button>
        ))}
      </div>
      {choice ? (
        <button
          type="button"
          onClick={() => {
            steppedAt.current = -Infinity;
            setChoice(null);
          }}
          className="min-h-11 cursor-pointer self-center px-4 text-muted underline underline-offset-4"
        >
          내 답 다시 고르기
        </button>
      ) : (
        <p className="min-h-11 text-center text-muted">정답은 없어요. 마음 가는 쪽으로요.</p>
      )}
      <p role="status" className={dayOver ? "text-center" : "sr-only"}>
        {dayOver && "방금 자정이 지났어요. 곧 새 질문이 나와요."}
      </p>
    </section>
  );
}

/** 한 명이면 나, 여럿이면 다수 */
function Group({ side, people, className }: { side: Side; people: 1 | 3; className: string }) {
  return (
    <svg viewBox={people === 1 ? "0 0 56 56" : "0 0 104 56"} aria-hidden="true" className={`shrink-0 ${className}`}>
      {people === 3 && (
        <>
          <Person role="staff" color={SIDE[side].suit} facing="right" x="0" y="0" width="56" height="56" />
          <Person role="staff" color={SIDE[side].suit} facing="left" x="48" y="0" width="56" height="56" />
        </>
      )}
      <Person role="staff" color={SIDE[side].suit} x={people === 1 ? 0 : 24} y="0" width="56" height="56" />
    </svg>
  );
}

function Pick({ label, text, side, people }: { label: string; text: string; side: Side; people: 1 | 3 }) {
  return (
    <div className="flex flex-col rounded-2xl px-4 pt-3 text-ink" style={{ background: SIDE[side].face }}>
      <dt className="text-sm">{label}</dt>
      <dd className="flex flex-1 flex-col justify-between gap-2 font-display text-lg leading-tight">
        {text}
        <Group side={side} people={people} className="h-14 self-end" />
      </dd>
    </div>
  );
}

function SendNotice({ answer, status, onRetry }: { answer: Answer; status: SendStatus; onRetry: () => void }) {
  if (answer.sent) {
    return <p role="status" className="text-muted">결과는 내일 0시에 나와요.</p>;
  }
  if (status === "sending") {
    return (
      <p role="status" className="text-muted">
        답을 보내는 중…
      </p>
    );
  }
  return (
    <div role="alert" className="flex flex-col gap-2.5">
      <p>
        {status === "wrong-day"
          ? "기기 날짜가 한국 시간과 달라 답을 보내지 못했어요. 날짜 설정을 확인해 주세요."
          : "답이 들어갔는지 확인하지 못했어요. 이 기기에는 남아 있어요."}
      </p>
      <button type="button" onClick={onRetry} className="btn-secondary">
        다시 보내기
      </button>
    </div>
  );
}
