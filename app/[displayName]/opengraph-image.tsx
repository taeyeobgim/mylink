import { ImageResponse } from 'next/og';
import {
  extractHostname,
  getDynamicProfileOgData,
  getOgFonts,
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  truncateText,
  VDS_OG_COLORS,
} from '../../lib/og';

export const alt = '마이링크 (MyLink) 프로필';
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;
export const dynamic = 'force-dynamic';

export default async function Image({
  params,
}: {
  params: Promise<{ displayName: string }>;
}) {
  const { displayName: rawDisplayName } = await params;

  const [fonts, ogData] = await Promise.all([
    getOgFonts(),
    getDynamicProfileOgData(rawDisplayName),
  ]);

  const {
    displayName,
    profile,
    topLinks,
    totalLinksCount,
    totalClicks,
    avatarDataUrl,
    dDayText,
  } = ogData;

  const initials = displayName.slice(0, 2).toUpperCase() || 'ML';
  const profileTitle = profile?.title?.trim()
    ? truncateText(profile.title, 28)
    : '나만의 링크 허브 · 마이링크';
  const profileBio = profile?.bio?.trim()
    ? truncateText(profile.bio, 76)
    : `${displayName}님의 모든 채널과 콘텐츠를 한 화면에서 만나보세요.`;
  const websiteHost = extractHostname(profile?.websiteUrl);
  const hasStatusGauge = Boolean(
    profile?.showStatusGauge && profile?.statusGaugeLabel?.trim()
  );

  const fallbackPreviewRows = [
    {
      title: `${truncateText(displayName, 14)}의 링크 허브`,
      category: '프로필',
      host: `/${truncateText(displayName, 12)}`,
      clicksText: 'LIVE',
      highlighted: true,
    },
    {
      title: '모든 소셜 채널 모아보기',
      category: '채널',
      host: 'mylink',
      clicksText: 'HUB',
      highlighted: false,
    },
    {
      title: '단 하나의 링크로 연결',
      category: '소개',
      host: 'link-in-bio',
      clicksText: 'VDS',
      highlighted: false,
    },
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          backgroundColor: VDS_OG_COLORS.bg,
          color: VDS_OG_COLORS.onView1,
          fontFamily: 'Pretendard',
          overflow: 'hidden',
          padding: '44px 54px',
        }}
      >
        {/* VDS Warm Orange Ambient Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-190px',
            right: '-110px',
            width: '640px',
            height: '640px',
            borderRadius: '9999px',
            background:
              'radial-gradient(circle, rgba(255,93,0,0.22) 0%, rgba(255,93,0,0.05) 46%, rgba(12,12,12,0) 72%)',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-220px',
            left: '-120px',
            width: '500px',
            height: '500px',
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
            top: '20px',
            right: '20px',
            bottom: '20px',
            left: '20px',
            borderRadius: '24px',
            border: `1px solid ${VDS_OG_COLORS.outline1}`,
            display: 'flex',
          }}
        />

        {/* Top Header Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          {/* Brand Mark */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 16px',
              borderRadius: '9999px',
              backgroundColor: VDS_OG_COLORS.surface1,
              border: `1px solid ${VDS_OG_COLORS.outline2}`,
            }}
          >
            <div
              style={{
                width: '9px',
                height: '9px',
                borderRadius: '9999px',
                backgroundColor: VDS_OG_COLORS.primary,
                display: 'flex',
              }}
            />
            <span
              style={{
                fontSize: '16px',
                fontWeight: 800,
                color: VDS_OG_COLORS.onView1,
              }}
            >
              마이링크
            </span>
            <span
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: VDS_OG_COLORS.onView3,
              }}
            >
              MyLink
            </span>
          </div>

          {/* Handle + Optional D-Day Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            {dDayText && profile?.dDayLabel && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '8px 14px',
                  borderRadius: '9999px',
                  backgroundColor: VDS_OG_COLORS.surface1,
                  border: `1px solid ${VDS_OG_COLORS.outline2}`,
                  fontSize: '14px',
                  fontWeight: 700,
                  color: VDS_OG_COLORS.onView1,
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ff782c"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>
                  {truncateText(profile.dDayLabel, 14)} {dDayText}
                </span>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '9999px',
                backgroundColor: VDS_OG_COLORS.primaryContainer,
                border: `1px solid ${VDS_OG_COLORS.primaryBorder}`,
                fontSize: '15px',
                fontWeight: 700,
                color: VDS_OG_COLORS.primaryBright,
              }}
            >
              <span>/{truncateText(displayName, 20)}</span>
            </div>
          </div>
        </div>

        {/* Center Main Content */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '36px',
            flex: 1,
            paddingTop: '18px',
            paddingBottom: '18px',
            position: 'relative',
          }}
        >
          {/* Left: Creator Profile Card */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '20px',
              flex: 1,
              minWidth: 0,
            }}
          >
            {/* Avatar + Name + Title */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '22px',
              }}
            >
              {/* Primary-ringed Avatar */}
              <div
                style={{
                  width: '108px',
                  height: '108px',
                  borderRadius: '9999px',
                  padding: '4px',
                  backgroundColor: VDS_OG_COLORS.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '9999px',
                    backgroundColor: VDS_OG_COLORS.surface2,
                    border: `3px solid ${VDS_OG_COLORS.bg}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {avatarDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarDataUrl}
                      alt={displayName}
                      width={100}
                      height={100}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: '9999px',
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        fontSize: '34px',
                        fontWeight: 800,
                        color: VDS_OG_COLORS.onView1,
                        letterSpacing: '0.02em',
                      }}
                    >
                      {initials}
                    </span>
                  )}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    fontSize: '42px',
                    fontWeight: 800,
                    color: VDS_OG_COLORS.onView1,
                    letterSpacing: '-0.03em',
                    lineHeight: 1.15,
                  }}
                >
                  {truncateText(displayName, 16)}
                </span>
                <span
                  style={{
                    fontSize: '20px',
                    fontWeight: 700,
                    color: VDS_OG_COLORS.primaryBright,
                    lineHeight: 1.3,
                  }}
                >
                  {profileTitle}
                </span>
              </div>
            </div>

            {/* Bio */}
            <div
              style={{
                display: 'flex',
                fontSize: '20px',
                fontWeight: 400,
                color: VDS_OG_COLORS.onView2,
                lineHeight: 1.5,
              }}
            >
              {profileBio}
            </div>

            {/* Optional Status Gauge */}
            {hasStatusGauge && profile && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  backgroundColor: VDS_OG_COLORS.surface1,
                  border: `1px solid ${VDS_OG_COLORS.outline1}`,
                  borderRadius: '14px',
                  padding: '12px 16px',
                  width: '100%',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: VDS_OG_COLORS.onView2,
                  }}
                >
                  <span>{truncateText(profile.statusGaugeLabel, 24)}</span>
                  <span
                    style={{
                      fontWeight: 700,
                      color: VDS_OG_COLORS.primaryBright,
                    }}
                  >
                    {profile.statusGaugeValue}%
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
                      width: `${Math.max(4, Math.min(100, profile.statusGaugeValue))}%`,
                      height: '100%',
                      borderRadius: '9999px',
                      backgroundColor: VDS_OG_COLORS.primary,
                      display: 'flex',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Profile Metric Chips */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '8px 14px',
                  borderRadius: '9999px',
                  backgroundColor: VDS_OG_COLORS.surface2,
                  border: `1px solid ${VDS_OG_COLORS.outline2}`,
                  fontSize: '14px',
                  fontWeight: 700,
                  color: VDS_OG_COLORS.onView1,
                }}
              >
                <div
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '9999px',
                    backgroundColor: VDS_OG_COLORS.primary,
                    display: 'flex',
                  }}
                />
                <span>
                  {totalLinksCount > 0
                    ? `등록 링크 ${totalLinksCount}개`
                    : '커스텀 링크 허브'}
                </span>
              </div>

              {totalLinksCount > 0 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '8px 14px',
                    borderRadius: '9999px',
                    backgroundColor: VDS_OG_COLORS.surface1,
                    border: `1px solid ${VDS_OG_COLORS.outline1}`,
                    fontSize: '14px',
                    fontWeight: 500,
                    color: VDS_OG_COLORS.onView2,
                  }}
                >
                  <span>누적 클릭 {totalClicks.toLocaleString()}회</span>
                </div>
              )}

              {profile?.showCheerButton && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '9999px',
                    backgroundColor: VDS_OG_COLORS.primaryContainer,
                    border: `1px solid ${VDS_OG_COLORS.primaryBorder}`,
                    fontSize: '14px',
                    fontWeight: 700,
                    color: VDS_OG_COLORS.primaryBright,
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="#ff5d00"
                  >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  <span>
                    {truncateText(profile.cheerButtonLabel || '공감', 10)}{' '}
                    {(profile.cheerCount ?? 0).toLocaleString()}
                  </span>
                </div>
              )}

              {websiteHost && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '9999px',
                    backgroundColor: VDS_OG_COLORS.surface1,
                    border: `1px solid ${VDS_OG_COLORS.outline1}`,
                    fontSize: '14px',
                    fontWeight: 500,
                    color: VDS_OG_COLORS.onView2,
                  }}
                >
                  <span>{truncateText(websiteHost, 24)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Featured Links Bento Panel */}
          <div
            style={{
              width: '428px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              backgroundColor: VDS_OG_COLORS.surface2,
              border: `1px solid ${VDS_OG_COLORS.outline2}`,
              borderRadius: '22px',
              padding: '22px',
              flexShrink: 0,
            }}
          >
            {/* Panel Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '12px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '9999px',
                    backgroundColor: VDS_OG_COLORS.primary,
                    display: 'flex',
                  }}
                />
                <span
                  style={{
                    fontSize: '15px',
                    fontWeight: 800,
                    color: VDS_OG_COLORS.onView1,
                  }}
                >
                  {topLinks.length > 0 ? '대표 링크' : '프로필 미리보기'}
                </span>
              </div>

              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: VDS_OG_COLORS.onView3,
                }}
              >
                {topLinks.length > 0
                  ? `TOP ${topLinks.length}`
                  : 'LINK IN BIO'}
              </span>
            </div>

            {/* Stacked Link Items */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                flex: 1,
                justifyContent: 'center',
              }}
            >
              {topLinks.length > 0
                ? topLinks.map((link, idx) => {
                    const isFeatured = idx === 0 || link.isFavorite;
                    const host = extractHostname(link.url);
                    return (
                      <div
                        key={String(link.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          padding: '14px 16px',
                          borderRadius: '14px',
                          backgroundColor: isFeatured
                            ? VDS_OG_COLORS.primaryContainer
                            : VDS_OG_COLORS.surface1,
                          border: `1px solid ${
                            isFeatured
                              ? VDS_OG_COLORS.primaryBorder
                              : VDS_OG_COLORS.outline1
                          }`,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px',
                            minWidth: 0,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '7px',
                            }}
                          >
                            {link.isFavorite ? (
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="#fca50e"
                              >
                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                              </svg>
                            ) : (
                              <div
                                style={{
                                  width: '7px',
                                  height: '7px',
                                  borderRadius: '9999px',
                                  backgroundColor: isFeatured
                                    ? VDS_OG_COLORS.primary
                                    : VDS_OG_COLORS.onView3,
                                  display: 'flex',
                                }}
                              />
                            )}
                            <span
                              style={{
                                fontSize: '16px',
                                fontWeight: 700,
                                color: VDS_OG_COLORS.onView1,
                              }}
                            >
                              {truncateText(link.title, 18)}
                            </span>
                          </div>
                          <span
                            style={{
                              fontSize: '12px',
                              fontWeight: 500,
                              color: VDS_OG_COLORS.onView3,
                            }}
                          >
                            {truncateText(link.category || '링크', 10)}
                            {host ? ` · ${truncateText(host, 22)}` : ''}
                          </span>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '5px 10px',
                            borderRadius: '9999px',
                            backgroundColor: isFeatured
                              ? 'rgba(255, 93, 0, 0.16)'
                              : VDS_OG_COLORS.surface1,
                            fontSize: '12px',
                            fontWeight: 700,
                            color: isFeatured
                              ? VDS_OG_COLORS.primaryBright
                              : VDS_OG_COLORS.onView2,
                            flexShrink: 0,
                          }}
                        >
                          <span>{(link.clicks ?? 0).toLocaleString()}회</span>
                        </div>
                      </div>
                    );
                  })
                : fallbackPreviewRows.map((row) => (
                    <div
                      key={row.title}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '14px 16px',
                        borderRadius: '14px',
                        backgroundColor: row.highlighted
                          ? VDS_OG_COLORS.primaryContainer
                          : VDS_OG_COLORS.surface1,
                        border: `1px solid ${
                          row.highlighted
                            ? VDS_OG_COLORS.primaryBorder
                            : VDS_OG_COLORS.outline1
                        }`,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '16px',
                            fontWeight: 700,
                            color: VDS_OG_COLORS.onView1,
                          }}
                        >
                          {row.title}
                        </span>
                        <span
                          style={{
                            fontSize: '12px',
                            fontWeight: 500,
                            color: VDS_OG_COLORS.onView3,
                          }}
                        >
                          {row.category} · {row.host}
                        </span>
                      </div>
                      <span
                        style={{
                          padding: '5px 10px',
                          borderRadius: '9999px',
                          backgroundColor: row.highlighted
                            ? 'rgba(255, 93, 0, 0.16)'
                            : VDS_OG_COLORS.surface1,
                          fontSize: '11px',
                          fontWeight: 700,
                          color: row.highlighted
                            ? VDS_OG_COLORS.primaryBright
                            : VDS_OG_COLORS.onView3,
                        }}
                      >
                        {row.clicksText}
                      </span>
                    </div>
                  ))}
            </div>

            {/* Panel Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '12px',
                borderTop: `1px solid ${VDS_OG_COLORS.outline1}`,
                fontSize: '13px',
                fontWeight: 500,
                color: VDS_OG_COLORS.onView3,
              }}
            >
              <span>
                {totalLinksCount > 3
                  ? `+ ${totalLinksCount - 3}개의 링크 더보기`
                  : '프로필 페이지에서 바로 이동'}
              </span>
              <span
                style={{
                  fontWeight: 700,
                  color: VDS_OG_COLORS.primaryBright,
                }}
              >
                방문하기 →
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Viral Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          <span
            style={{
              fontSize: '14px',
              fontWeight: 500,
              color: VDS_OG_COLORS.onView3,
            }}
          >
            단 하나의 링크로 모든 채널을 연결하세요
          </span>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '7px 15px',
              borderRadius: '9999px',
              backgroundColor: VDS_OG_COLORS.surface1,
              border: `1px solid ${VDS_OG_COLORS.outline2}`,
              fontSize: '13px',
              fontWeight: 500,
              color: VDS_OG_COLORS.onView2,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#ff5d00">
              <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
            </svg>
            <span>Made with</span>
            <span
              style={{
                fontWeight: 800,
                color: VDS_OG_COLORS.onView1,
              }}
            >
              마이링크 (MyLink)
            </span>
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
