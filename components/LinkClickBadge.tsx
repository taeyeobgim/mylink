import { MousePointerClick } from 'lucide-react';

/**
 * 링크 목록 카드 하단에 개별 링크의 누적 클릭 수를 표시하는 뱃지
 */
export default function LinkClickBadge({ clicks }: { clicks?: number }) {
  const formattedClicks = (clicks ?? 0).toLocaleString();

  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[11px] font-medium text-[var(--vds-on-view2)]"
      title={`클릭 수 ${formattedClicks}회`}
      aria-label={`클릭 수 ${formattedClicks}회`}
    >
      <MousePointerClick className="w-3 h-3 text-[var(--vds-primary)]" />
      <span>클릭 {formattedClicks}회</span>
    </span>
  );
}
