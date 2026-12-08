"use client";

import { CATEGORIES } from "@/content/liar/words";
import {
  defaultName,
  DISCUSSION_MINUTES,
  MAX_PLAYERS,
  MIN_PLAYERS,
  NAME_MAX,
  nameError,
  playerNames,
  RANDOM_CATEGORY,
  type Settings,
  TWO_LIARS_MIN_PLAYERS,
} from "@/lib/liar/game";

const chip = (active: boolean) => `btn-secondary ${active ? "!border-accent !bg-accent !text-accent-text" : ""}`;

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
    <label className={`card flex min-h-14 items-center gap-3 ${disabled ? "opacity-50" : "cursor-pointer"}`}>
      <input
        type="checkbox"
        className="size-5 shrink-0 accent-(--accent)"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        <span className="block font-bold">{label}</span>
        <span className="block text-sm text-text-muted">{hint}</span>
      </span>
    </label>
  );
}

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
  const categoryId = CATEGORIES.some((c) => c.id === settings.categoryId) ? settings.categoryId : RANDOM_CATEGORY;

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (!error) onStart();
      }}
    >
      <p className="text-text-muted">폰 하나를 돌려 가며 제시어를 확인하고, 말로 라이어를 찾는 게임이에요.</p>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-bold">인원 ({MIN_PLAYERS}~{MAX_PLAYERS}명)</legend>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="btn-secondary !w-14 text-xl"
            aria-label="인원 줄이기"
            disabled={settings.count <= MIN_PLAYERS}
            onClick={() => update({ count: settings.count - 1 })}
          >
            −
          </button>
          <output className="flex-1 text-center text-2xl font-extrabold">{settings.count}명</output>
          <button
            type="button"
            className="btn-secondary !w-14 text-xl"
            aria-label="인원 늘리기"
            disabled={settings.count >= MAX_PLAYERS}
            onClick={() => update({ count: settings.count + 1 })}
          >
            +
          </button>
        </div>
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
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      </fieldset>

      <label className="flex flex-col gap-2 font-bold">
        카테고리
        <select className="field font-normal" value={categoryId} onChange={(event) => update({ categoryId: event.target.value })}>
          <option value={RANDOM_CATEGORY}>랜덤</option>
          {CATEGORIES.map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-bold">규칙</legend>
        <Toggle
          label="바보 라이어"
          hint="라이어도 모른 채 다른 제시어를 받아요."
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
          hint="지목된 라이어가 제시어를 맞히면 라이어 승리."
          checked={settings.reversal}
          onChange={(reversal) => update({ reversal })}
        />
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-bold">토론 시간</legend>
        <div className="grid grid-cols-2 gap-3">
          {DISCUSSION_MINUTES.map((minutes) => (
            <button
              key={minutes}
              type="button"
              className={chip(settings.minutes === minutes)}
              aria-pressed={settings.minutes === minutes}
              onClick={() => update({ minutes })}
            >
              {minutes}분
            </button>
          ))}
        </div>
      </fieldset>

      <button type="submit" className="btn-primary" disabled={error !== null}>
        카드 나눠 주기
      </button>
    </form>
  );
}
