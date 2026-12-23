/** 다시 보는 중임을 알린다. 새로 뽑은 것으로 읽히면 안 된다. */
export function ReplayNote({ when }: { when: string }) {
  return (
    <p role="status" className="min-w-0 flex-1 rounded-xl bg-lamp px-3 py-1 leading-tight text-ink">
      <span className="block font-display text-lg leading-tight">다시 보기 중</span>
      <span className="block text-[13px] leading-tight">{when} 경주 그대로예요</span>
    </p>
  );
}
