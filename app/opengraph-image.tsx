import { ImageResponse } from 'next/og';
import {
  getOgFonts,
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  VDS_OG_COLORS,
} from '../lib/og';

export const alt = '마이링크 (MyLink) | 단 하나의 링크로 모든 채널을 연결하세요';
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

const PREVIEW_LINKS = [
  {
    title: 'GitHub 저장소',
    category: '개발',
    clicks: '1,980',
    featured: true,
  },
  {
    title: '기술 블로그 & 아카이브',
    category: '기록',
    clicks: '820',
    featured: false,
  },
  {
    title: '포트폴리오 & 협업 문의',
    category: '소개',
    clicks: '540',
    featured: false,
  },
] as const;

export default async function Image() {
  const fonts = await getOgFonts();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          backgroundColor: VDS_OG_COLORS.bg,
          color: VDS_OG_COLORS.onView1,
          fontFamily: 'Pretendard',
          overflow: 'hidden',
          padding: '52px 58px',
        }}
      >
        {/* VDS Warm Orange Ambient Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-180px',
            right: '-120px',
            width: '620px',
            height: '620px',
            borderRadius: '9999px',
            background:
              'radial-gradient(circle, rgba(255,93,0,0.20) 0%, rgba(255,93,0,0.04) 48%, rgba(12,12,12,0) 72%)',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-220px',
            left: '-140px',
            width: '520px',
            height: '520px',
            borderRadius: '9999px',
            background:
              'radial-gradient(circle, rgba(255,93,0,0.10) 0%, rgba(12,12,12,0) 70%)',
            display: 'flex',
          }}
        />

        {/* Subtle Hairline Frame */}
        <div
          style={{
            position: 'absolute',
            top: '24px',
            right: '24px',
            bottom: '24px',
            left: '24px',
            borderRadius: '24px',
            border: `1px solid ${VDS_OG_COLORS.outline1}`,
            display: 'flex',
          }}
        />

        {/* Main Content Split */}
        <div
          style={{
            display: 'flex',
            width: '100%',
            height: '100%',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '46px',
            position: 'relative',
          }}
        >
          {/* Left Column: Brand & Value Proposition */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              flex: 1,
              height: '100%',
              paddingTop: '6px',
              paddingBottom: '6px',
            }}
          >
            {/* Brand Lockup */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '9px 18px',
                  borderRadius: '9999px',
                  backgroundColor: VDS_OG_COLORS.primaryContainer,
                  border: `1px solid ${VDS_OG_COLORS.primaryBorder}`,
                }}
              >
                <div
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '9999px',
                    backgroundColor: VDS_OG_COLORS.primary,
                    display: 'flex',
                  }}
                />
                <span
                  style={{
                    fontSize: '18px',
                    fontWeight: 800,
                    color: VDS_OG_COLORS.onView1,
                    letterSpacing: '-0.02em',
                  }}
                >
                  마이링크
                </span>
                <span
                  style={{
                    fontSize: '16px',
                    fontWeight: 700,
                    color: VDS_OG_COLORS.primaryBright,
                  }}
                >
                  MyLink
                </span>
              </div>
            </div>

            {/* Hero Headline & Copy */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '18px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  fontSize: '50px',
                  fontWeight: 800,
                  lineHeight: 1.2,
                  letterSpacing: '-0.03em',
                }}
              >
                <span>단 하나의 링크로</span>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ color: VDS_OG_COLORS.primary }}>모든 채널</span>
                  <span>을 연결하세요</span>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  fontSize: '21px',
                  fontWeight: 400,
                  lineHeight: 1.5,
                  color: VDS_OG_COLORS.onView2,
                }}
              >
                <span>크리에이터의 프로필, 주요 링크, 실시간 클릭 통계를</span>
                <span>한 화면에 담아 공유하는 한국형 링크인바이오</span>
              </div>
            </div>

            {/* Feature Chips */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              {['고유 URL /handle', '실시간 클릭 통계', 'VDS 다크·라이트'].map(
                (label) => (
                  <div
                    key={label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '9px 16px',
                      borderRadius: '9999px',
                      backgroundColor: VDS_OG_COLORS.surface1,
                      border: `1px solid ${VDS_OG_COLORS.outline2}`,
                      fontSize: '15px',
                      fontWeight: 500,
                      color: VDS_OG_COLORS.onView1,
                    }}
                  >
                    {label}
                  </div>
                )
              )}
            </div>
          </div>

          {/* Right Column: Mini Link Hub Preview Card */}
          <div
            style={{
              width: '416px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              backgroundColor: VDS_OG_COLORS.surface2,
              border: `1px solid ${VDS_OG_COLORS.outline2}`,
              borderRadius: '22px',
              padding: '24px',
            }}
          >
            {/* Card Top Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '9999px',
                  backgroundColor: VDS_OG_COLORS.primaryContainer,
                  border: `1px solid ${VDS_OG_COLORS.primaryBorder}`,
                  fontSize: '14px',
                  fontWeight: 700,
                  color: VDS_OG_COLORS.primaryBright,
                }}
              >
                <span>/mylink</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 11px',
                  borderRadius: '9999px',
                  backgroundColor: VDS_OG_COLORS.surface1,
                  border: `1px solid ${VDS_OG_COLORS.outline1}`,
                  fontSize: '12px',
                  fontWeight: 700,
                  color: VDS_OG_COLORS.onView2,
                }}
              >
                <div
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '9999px',
                    backgroundColor: VDS_OG_COLORS.success,
                    display: 'flex',
                  }}
                />
                <span>LINK HUB</span>
              </div>
            </div>

            {/* Mini Profile Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
            >
              <div
                style={{
                  width: '62px',
                  height: '62px',
                  borderRadius: '9999px',
                  padding: '3px',
                  backgroundColor: VDS_OG_COLORS.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '9999px',
                    backgroundColor: VDS_OG_COLORS.surface2,
                    border: `2px solid ${VDS_OG_COLORS.bg}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    fontWeight: 800,
                    color: VDS_OG_COLORS.onView1,
                  }}
                >
                  ML
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '3px',
                }}
              >
                <span
                  style={{
                    fontSize: '20px',
                    fontWeight: 800,
                    color: VDS_OG_COLORS.onView1,
                  }}
                >
                  나만의 링크 허브
                </span>
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: 500,
                    color: VDS_OG_COLORS.onView2,
                  }}
                >
                  하나의 링크로 모든 채널을 연결
                </span>
              </div>
            </div>

            {/* Mini Status Gauge */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                backgroundColor: VDS_OG_COLORS.surface1,
                border: `1px solid ${VDS_OG_COLORS.outline1}`,
                borderRadius: '12px',
                padding: '12px 14px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  fontWeight: 500,
                  color: VDS_OG_COLORS.onView2,
                }}
              >
                <span>프로필 몰입 지수</span>
                <span
                  style={{
                    fontWeight: 700,
                    color: VDS_OG_COLORS.primaryBright,
                  }}
                >
                  94%
                </span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: '7px',
                  borderRadius: '9999px',
                  backgroundColor: VDS_OG_COLORS.outline2,
                  display: 'flex',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: '94%',
                    height: '100%',
                    borderRadius: '9999px',
                    backgroundColor: VDS_OG_COLORS.primary,
                    display: 'flex',
                  }}
                />
              </div>
            </div>

            {/* Mini Stacked Link Cards */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '9px',
              }}
            >
              {PREVIEW_LINKS.map((item) => (
                <div
                  key={item.title}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    backgroundColor: item.featured
                      ? VDS_OG_COLORS.primaryContainer
                      : VDS_OG_COLORS.surface1,
                    border: `1px solid ${
                      item.featured
                        ? VDS_OG_COLORS.primaryBorder
                        : VDS_OG_COLORS.outline1
                    }`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '9999px',
                        backgroundColor: item.featured
                          ? VDS_OG_COLORS.primary
                          : VDS_OG_COLORS.onView3,
                        display: 'flex',
                      }}
                    />
                    <span
                      style={{
                        fontSize: '15px',
                        fontWeight: 700,
                        color: VDS_OG_COLORS.onView1,
                      }}
                    >
                      {item.title}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 500,
                        color: VDS_OG_COLORS.onView3,
                      }}
                    >
                      {item.category}
                    </span>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: item.featured
                          ? VDS_OG_COLORS.primaryBright
                          : VDS_OG_COLORS.onView2,
                      }}
                    >
                      {item.clicks}회
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts,
    }
  );
}
