"use client";

import { Icon } from "@/components/Icon";
import { CATEGORIES } from "@/content/liar/words";
import {
  defaultName,
  DISCUSSION_MINUTES,
  liarCount,
  MAX_PLAYERS,
  MIN_PLAYERS,
  NAME_MAX,
  nameError,
  playerNames,
  RANDOM_CATEGORY,
  type Settings,
  TWO_LIARS_MIN_PLAYERS,
} from "@/lib/liar/game";

const COUNTS = Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => MIN_PLAYERS + i);

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className={`btn-secondary min-h-14 px-2 text-xl ${active ? "border-fg bg-fg text-bg" : ""}`}
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Toggle({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className={`flex min-h-14 items-center gap-3 py-1 ${disabled ? "text-muted" : "cursor-pointer"}`}>
      <input
        type="checkbox"
        className="size-6 shrink-0 accent-lamp"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        <span className="block font-bold">{label}</span>
        <span className="block text-sm text-muted">{hint}</span>
      </span>
    </label>
  );
}

/** 인원만 고르면 바로 시작한다. 나머지는 접어 둔다. */
export function SetupScreen({
  settings,
  onChange,
  onStart,
}: {
  settings: Settings;
  onChange: (settings: Settings) => void;
  onStart: () => void;
}) {
  const update = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });
  const error = nameError(playerNames(settings));
  const twoAllowed = settings.count >= TWO_LIARS_MIN_PLAYERS;
  const category = CATEGORIES.find((c) => c.id === settings.categoryId);
  const summary = [
    category ? category.label : "카테고리 랜덤",
    `토론 ${settings.minutes}분`,
    settings.fool && "바보 라이어",
    liarCount(settings) === 2 && "라이어 2명",
    !settings.reversal && "역전 없음",
  ].filter(Boolean);

  return (
    <section className="flex flex-col gap-5">
      <fieldset>
        <legend className="mb-3 font-display text-3xl">몇 명이에요?</legend>
        <div className="grid grid-cols-4 gap-2.5">
          {COUNTS.map((count) => (
            <Choice key={count} active={settings.count === count} onClick={() => update({ count })}>
              {count}명
            </Choice>
          ))}
        </div>
      </fieldset>

      <div>
        <p className="mb-2 text-danger-ink" role="alert">
          {error}
        </p>
        <button type="button" className="btn-primary min-h-16" disabled={error !== null} onClick={onStart}>
          {settings.count}명 시작
        </button>
      </div>

      <details className="group border-y border-line">
        <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 py-2">
          <span>
            <span className="block font-display text-lg">이름·카테고리·규칙 바꾸기</span>
            <span className="block text-sm text-muted">{summary.join(" · ")}</span>
          </span>
          <Icon name="arrow" className="size-6 rotate-90 group-open:-rotate-90" />
        </summary>

        <div className="flex flex-col gap-6 pt-3 pb-5">
          <fieldset>
            <legend className="mb-2 font-bold">이름 (안 써도 돼요)</legend>
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: settings.count }, (_, i) => (
                <input
                  key={i}
                  className="field min-w-0"
                  aria-label={`${i + 1}번 이름`}
                  placeholder={defaultName(i)}
                  maxLength={NAME_MAX}
                  autoComplete="off"
                  value={settings.names[i] ?? ""}
                  onChange={(event) => {
                    const names = Array.from(
                      { length: Math.max(settings.names.length, i + 1) },
                      (_, n) => settings.names[n] ?? "",
                    );
                    names[i] = event.target.value;
                    update({ names });
                  }}
                />
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-2 font-bold">
            카테고리
            <select
              className="field font-normal"
              value={category?.id ?? RANDOM_CATEGORY}
              onChange={(event) => update({ categoryId: event.target.value })}
            >
              <option value={RANDOM_CATEGORY}>랜덤</option>
              {CATEGORIES.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <fieldset>
            <legend className="mb-2 font-bold">토론 시간</legend>
            <div className="grid grid-cols-2 gap-2.5">
              {DISCUSSION_MINUTES.map((minutes) => (
                <Choice key={minutes} active={settings.minutes === minutes} onClick={() => update({ minutes })}>
                  {minutes}분
                </Choice>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-1 font-bold">규칙</legend>
            <Toggle
              label="바보 라이어"
              hint="라이어도 자기가 라이어인 줄 몰라요. 비슷한 다른 제시어를 받아요."
              checked={settings.fool}
              onChange={(fool) => update({ fool })}
            />
            <Toggle
              label="라이어 2명"
              hint={`${TWO_LIARS_MIN_PLAYERS}명부터 켤 수 있어요.`}
              checked={twoAllowed && settings.twoLiars}
              disabled={!twoAllowed}
              onChange={(twoLiars) => update({ twoLiars })}
            />
            <Toggle
              label="라이어 역전"
              hint="들킨 라이어가 제시어를 맞히면 라이어가 이겨요."
              checked={settings.reversal}
              onChange={(reversal) => update({ reversal })}
            />
          </fieldset>
        </div>
      </details>
    </section>
  );
}
