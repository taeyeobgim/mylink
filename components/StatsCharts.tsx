'use client';

import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from './ui/chart';
import { LinkItem } from '../data/links';

const CATEGORY_CHART_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'oklch(0.65 0.17 195)',
  'oklch(0.66 0.19 320)',
];

function truncateLabel(text: string, maxLen = 13): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, maxLen - 1)}…`;
}

export interface CategoryStatItem {
  key: string;
  category: string;
  clicks: number;
  linkCount: number;
  percentage: number;
  fill: string;
}

interface StatsChartsProps {
  links: LinkItem[];
  totalClicks: number;
  selectedCategory: string;
}

export default function StatsCharts({
  links,
  totalClicks,
  selectedCategory,
}: StatsChartsProps) {
  const filteredLinks = useMemo(() => {
    const base =
      selectedCategory === '전체'
        ? links
        : links.filter((link) => link.category === selectedCategory);

    return [...base].sort((a, b) => (b.clicks ?? 0) - (a.clicks ?? 0));
  }, [links, selectedCategory]);

  const barData = useMemo(() => {
    return filteredLinks.slice(0, 8).map((link) => ({
      id: String(link.id),
      shortTitle: truncateLabel(link.title, 12),
      fullTitle: link.title,
      category: link.category,
      clicks: link.clicks ?? 0,
    }));
  }, [filteredLinks]);

  const barChartConfig = useMemo<ChartConfig>(
    () => ({
      clicks: {
        label: '클릭 수',
        color: 'var(--chart-1)',
      },
    }),
    []
  );

  const { categoryData, categoryChartConfig, filteredClicks } = useMemo(() => {
    const grouped = new Map<string, { clicks: number; linkCount: number }>();

    for (const link of links) {
      const cat = link.category || '기타';
      const prev = grouped.get(cat) ?? { clicks: 0, linkCount: 0 };
      grouped.set(cat, {
        clicks: prev.clicks + (link.clicks ?? 0),
        linkCount: prev.linkCount + 1,
      });
    }

    const sortedEntries = Array.from(grouped.entries()).sort(
      (a, b) => b[1].clicks - a[1].clicks || b[1].linkCount - a[1].linkCount
    );

    const config: ChartConfig = {};
    const items: CategoryStatItem[] = sortedEntries.map(([category, info], index) => {
      const key = `cat_${index}`;
      const fill = CATEGORY_CHART_COLORS[index % CATEGORY_CHART_COLORS.length];
      config[key] = {
        label: category,
        color: fill,
      };
      return {
        key,
        category,
        clicks: info.clicks,
        linkCount: info.linkCount,
        percentage:
          totalClicks > 0
            ? Math.round((info.clicks / totalClicks) * 1000) / 10
            : 0,
        fill,
      };
    });

    const filteredSum = filteredLinks.reduce(
      (sum, link) => sum + (link.clicks ?? 0),
      0
    );

    return {
      categoryData: items,
      categoryChartConfig: config,
      filteredClicks: filteredSum,
    };
  }, [links, filteredLinks, totalClicks]);

  const activeCategorySlices = useMemo(
    () => categoryData.filter((item) => item.clicks > 0),
    [categoryData]
  );

  const barChartHeight = Math.max(200, barData.length * 36 + 32);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* 링크별 클릭 수 막대 차트 */}
      <Card className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] ring-0 shadow-none rounded-[12px] py-4 gap-3">
        <CardHeader className="px-4 pb-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-[8px] bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-[15px] font-bold text-[var(--vds-on-view1)]">
                  링크별 클릭 수
                </CardTitle>
                <CardDescription className="text-[12px] font-normal text-[var(--vds-on-view2)]">
                  {selectedCategory === '전체'
                    ? `상위 ${barData.length}개 링크 클릭 현황`
                    : `${selectedCategory} · ${filteredClicks.toLocaleString()}회`}
                </CardDescription>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view2)] shrink-0">
              Top {barData.length}
            </span>
          </div>
        </CardHeader>

        <CardContent className="px-4">
          {barData.length === 0 ? (
            <div className="py-12 text-center text-[13px] font-normal text-[var(--vds-on-view3)]">
              표시할 링크 데이터가 없습니다.
            </div>
          ) : (
            <ChartContainer
              config={barChartConfig}
              className="w-full aspect-auto"
              style={{ height: `${barChartHeight}px` }}
            >
              <BarChart
                accessibilityLayer
                data={barData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
              >
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => Number(v).toLocaleString()}
                />
                <YAxis
                  dataKey="shortTitle"
                  type="category"
                  width={88}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12 }}
                />
                <ChartTooltip
                  cursor={{ fill: 'var(--vds-surface1)' }}
                  content={
                    <ChartTooltipContent
                      indicator="dot"
                      className="bg-[var(--vds-surface2)] border-[var(--vds-outline2)] shadow-none rounded-[8px]"
                      labelFormatter={(_label, payload) => {
                        const row = payload?.[0]?.payload as
                          | { fullTitle?: string; category?: string }
                          | undefined;
                        if (!row?.fullTitle) return _label;
                        return row.category
                          ? `${row.fullTitle} (${row.category})`
                          : row.fullTitle;
                      }}
                    />
                  }
                />
                <Bar
                  dataKey="clicks"
                  fill="var(--color-clicks)"
                  radius={[0, 6, 6, 0]}
                  barSize={18}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* 카테고리별 클릭 비율 (도넛 차트) */}
      <Card className="bg-[var(--vds-surface2)] border border-[var(--vds-outline2)] ring-0 shadow-none rounded-[12px] py-4 gap-3">
        <CardHeader className="px-4 pb-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-[8px] bg-[var(--vds-surface1)] border border-[var(--vds-outline1)] text-[var(--vds-on-view1)] flex items-center justify-center shrink-0">
                <PieChartIcon className="w-4 h-4 text-[var(--vds-primary)]" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-[15px] font-bold text-[var(--vds-on-view1)]">
                  카테고리별 클릭 비율
                </CardTitle>
                <CardDescription className="text-[12px] font-normal text-[var(--vds-on-view2)]">
                  전체 링크({links.length}개) 기준 클릭 비중
                </CardDescription>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--vds-primary-container)] text-[var(--vds-on-view-primary)] shrink-0">
              {categoryData.length}개
            </span>
          </div>
        </CardHeader>

        <CardContent className="px-4">
          {totalClicks === 0 || activeCategorySlices.length === 0 ? (
            <div className="py-12 text-center space-y-1.5">
              <p className="text-[13px] font-medium text-[var(--vds-on-view2)]">
                아직 집계된 클릭 데이터가 없습니다.
              </p>
              <p className="text-[12px] font-normal text-[var(--vds-on-view3)]">
                공유된 개인 페이지에서 링크가 클릭되면 카테고리별 비율이 표시됩니다.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <ChartContainer
                config={categoryChartConfig}
                className="mx-auto w-full max-h-[220px] aspect-square max-w-[240px]"
              >
                <PieChart accessibilityLayer>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        nameKey="key"
                        hideLabel
                        className="bg-[var(--vds-surface2)] border-[var(--vds-outline2)] shadow-none rounded-[8px]"
                        formatter={(value, _name, item) => {
                          const row = item?.payload as CategoryStatItem | undefined;
                          return (
                            <div className="flex w-full items-center justify-between gap-4">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                                  style={{ backgroundColor: row?.fill }}
                                />
                                <span className="text-[var(--vds-on-view2)] font-medium">
                                  {row?.category ?? ''}
                                </span>
                              </div>
                              <span className="font-mono font-bold text-[var(--vds-on-view1)] tabular-nums">
                                {Number(value).toLocaleString()}회 ({row?.percentage ?? 0}%)
                              </span>
                            </div>
                          );
                        }}
                      />
                    }
                  />
                  <Pie
                    data={activeCategorySlices}
                    dataKey="clicks"
                    nameKey="key"
                    innerRadius={46}
                    outerRadius={74}
                    paddingAngle={2}
                    strokeWidth={2}
                  >
                    {activeCategorySlices.map((entry) => (
                      <Cell key={entry.key} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartLegend
                    content={
                      <ChartLegendContent
                        nameKey="key"
                        className="flex-wrap gap-x-3 gap-y-1 text-[12px] font-medium"
                      />
                    }
                  />
                </PieChart>
              </ChartContainer>

              {/* 카테고리 요약 리스트 */}
              <div className="space-y-1 pt-2 border-t border-[var(--vds-outline1)]">
                {categoryData.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-2 text-[12px] py-1"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                        style={{ backgroundColor: item.fill }}
                      />
                      <span className="font-bold text-[var(--vds-on-view1)] truncate">
                        {item.category}
                      </span>
                      <span className="text-[11px] font-normal text-[var(--vds-on-view3)]">
                        {item.linkCount}개
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono">
                      <span className="text-[var(--vds-on-view2)] font-medium">
                        {item.clicks.toLocaleString()}회
                      </span>
                      <span className="w-12 text-right font-bold text-[var(--vds-on-view-primary)]">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
