"use client";

import { useRef, useState } from "react";
import { AdSlot } from "@/components/AdSlot";
import { finishGame } from "@/components/quest/questStore";
import { useKstDate } from "@/components/quiz/useKstDate";
import { useStoredValue } from "@/components/salary/useStoredValue";
import { ShareActions } from "@/components/ShareActions";
import { track } from "@/lib/analytics/track";
import {
  guessError,
  KIND_LABELS,
  KINDS,
  type Mark,
  markGuess,
  MAX_TRIES,
  normalizeAnswer,
  parseProgress,
  type Puzzle,
  puzzlesFor,
  resultText,
  scoreLabel,
  statusOf,
} from "@/lib/quiz/quiz";
import { kstDate } from "@/lib/time";

const STORAGE_KEY = "ddanjit.quiz.v1";

const MARK_STYLE: Record<Mark, string> = {
  hit: "border-success bg-success text-bg",
  near: "border-[#f2b705] bg-[#f2b705] text-[#1b1b1f]",
  miss: "border-border bg-surface text-text-muted",
};
const MARK_TEXT: Record<Mark, string> = { hit: "맞음", near: "다른 자리", miss: "없음" };

function PuzzleCard({
  puzzle,
  guesses,
  onGuess,
}: {
  puzzle: Puzzle;
  guesses: string[];
  onGuess: (guess: string) => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const box = useRef<HTMLInputElement>(null);
  const status = statusOf(puzzle, guesses);
  const title = `${KIND_LABELS[puzzle.kind]} 문제`;

  function submit() {
    const guess = normalizeAnswer(box.current?.value ?? "");
    if (!guess) return;
    const problem = guessError(puzzle, guesses, guess);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setValue("");
    if (box.current) box.current.value = "";
    onGuess(guess);
  }

  return (
    <section className="card flex flex-col gap-3" aria-label={title}>
      <h2 className="font-bold">{title}</h2>
      <p className="text-sm text-text-muted">
        {puzzle.category} · {puzzle.answer.length}글자
      </p>
      <p className={`text-center font-extrabold ${puzzle.kind === "chosung" ? "text-4xl tracking-widest" : "text-xl"}`}>
        {puzzle.prompt}
      </p>

      <ol className="flex flex-col items-center gap-1" aria-live="polite">
        {guesses.map((guess) => {
          const marks = markGuess(puzzle.answer, guess);
          return (
            <li key={guess} className="flex gap-1">
              {[...guess].map((char, i) => (
                <span
                  key={i}
                  aria-label={`${char} ${MARK_TEXT[marks[i]]}`}
                  className={`flex size-10 items-center justify-center rounded border font-bold ${MARK_STYLE[marks[i]]}`}
                >
                  {char}
                </span>
              ))}
            </li>
          );
        })}
      </ol>

      {status === "playing" ? (
        <>
          <div className="flex gap-2">
            <input
              ref={box}
              className="field min-w-0 flex-1"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                // 한글 조합이 끝난 뒤의 값으로 제출한다. 두 번 불려도 두 번째는 빈칸이라 넘어간다.
                window.setTimeout(submit, 0);
              }}
              aria-label={`${title} 답`}
              placeholder={puzzle.kind === "chosung" ? "낱말 입력" : "빈칸에 들어갈 말"}
              autoComplete="off"
              enterKeyHint="send"
            />
            <button type="button" className="btn-secondary w-auto shrink-0" onClick={submit}>
              확인
            </button>
          </div>
          <p className="text-sm text-text-muted">
            남은 기회 {MAX_TRIES - guesses.length}번
          </p>
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
        </>
      ) : (
        <p className="text-center" role="status">
          <strong className={status === "solved" ? "text-success" : "text-danger"}>
            {status === "solved" ? `${scoreLabel(puzzle, guesses)} 정답!` : "아쉬워요."}
          </strong>{" "}
          {puzzle.solution}
        </p>
      )}
    </section>
  );
}

export function QuizGame() {
  const today = useKstDate();
  const [raw, store] = useStoredValue(STORAGE_KEY);

  if (today === null || raw === null) return <p className="text-text-muted">불러오는 중…</p>;

  const puzzles = puzzlesFor(today);
  const progress = parseProgress(raw, today);
  const finished = KINDS.every((kind) => statusOf(puzzles[kind], progress.guesses[kind]) !== "playing");
  const solved = KINDS.filter((kind) => statusOf(puzzles[kind], progress.guesses[kind]) === "solved").length;
  const summary = KINDS.map((kind) => `${KIND_LABELS[kind]} ${scoreLabel(puzzles[kind], progress.guesses[kind])}`).join(" · ");

  function addGuess(kind: (typeof KINDS)[number], guess: string) {
    // 화면이 자정을 넘긴 직후라면 어제 문제의 답은 버린다.
    if (kstDate() !== today) return;
    const first = KINDS.every((k) => progress.guesses[k].length === 0);
    const guesses = { ...progress.guesses, [kind]: [...progress.guesses[kind], guess] };
    store(JSON.stringify({ date: progress.date, guesses }));
    if (first) track("start", "quiz");
    if (KINDS.every((k) => statusOf(puzzles[k], guesses[k]) !== "playing")) finishGame("quiz");
  }

  return (
    <>
      <p className="text-sm text-text-muted">{today} 문제 · 매일 0시(한국 시간)에 바뀝니다.</p>
      {KINDS.map((kind) => (
        <PuzzleCard
          key={`${today}-${kind}`}
          puzzle={puzzles[kind]}
          guesses={progress.guesses[kind]}
          onGuess={(guess) => addGuess(kind, guess)}
        />
      ))}
      <p className="text-sm text-text-muted">🟩 자리까지 맞음 · 🟨 다른 자리에 있음 · ⬜ 없음</p>
      {finished && (
        <>
          <p className="text-center text-lg font-extrabold">오늘 {KINDS.length}문제 중 {solved}문제 정답</p>
          <ShareActions
            card={{
              eyebrow: `일일 퀴즈 ${today}`,
              emoji: solved === KINDS.length ? "🎉" : "🧩",
              title: `${KINDS.length}문제 중 ${solved}개`,
              score: summary,
              description: "초성·속담, 하루 한 번",
            }}
            shareUrl="/quiz"
            shareText={`일일 퀴즈 ${summary}`}
            resultText={resultText(progress)}
            fileName={`quiz-${today}`}
            slug="quiz"
          />
          <AdSlot />
        </>
      )}
    </>
  );
}
