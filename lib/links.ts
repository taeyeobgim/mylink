import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  increment,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from './firebase';
import { LinkItem, DUMMY_LINKS } from '../data/links';

/**
 * Firestore 저장 경로: users/anonymous/links
 */
export const ANONYMOUS_LINKS_COLLECTION = 'users/anonymous/links';

export interface NewLinkInput {
  title: string;
  url: string;
  description?: string;
  category?: string;
  tags?: string[];
  favicon?: string;
  isFavorite?: boolean;
}

/**
 * URL 표준화 헬퍼 (http:// 또는 https:// 가 없을 경우 https:// 추가)
 */
export function formatUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * URL로부터 Google 파비콘 서비스 URL 추출
 */
export function getFaviconUrl(targetUrl: string): string {
  try {
    const parsed = new URL(formatUrl(targetUrl));
    return `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=64`;
  } catch {
    return '';
  }
}

/**
 * Firestore Timestamp / 문자열 / Date 객체를 표준 ISO 문자열로 변환
 */
export function parseCreatedAt(val: any): string {
  if (!val) return new Date().toISOString();
  if (typeof val?.toDate === 'function') {
    return val.toDate().toISOString();
  }
  if (typeof val?.seconds === 'number') {
    return new Date(val.seconds * 1000).toISOString();
  }
  if (val instanceof Date) {
    return val.toISOString();
  }
  return String(val);
}

/**
 * 타임스탬프 밀리초 추출 헬퍼 (최신순 내림차순 정렬용)
 */
export function getCreatedAtMillis(val: any): number {
  if (!val) return 0;
  if (typeof val?.toDate === 'function') {
    return val.toDate().getTime();
  }
  if (typeof val?.seconds === 'number') {
    return val.seconds * 1000;
  }
  const time = new Date(val).getTime();
  return isNaN(time) ? 0 : time;
}

/**
 * 새로운 링크를 Firestore (users/anonymous/links)에 저장
 */
export async function addLinkToFirestore(input: NewLinkInput): Promise<string> {
  const formattedUrl = formatUrl(input.url);
  const faviconUrl = input.favicon?.trim() || getFaviconUrl(formattedUrl);

  const newDoc = {
    title: input.title.trim(),
    description: input.description?.trim() || '',
    url: formattedUrl,
    category: input.category?.trim() || '기타',
    tags: input.tags || [],
    favicon: faviconUrl,
    isFavorite: !!input.isFavorite,
    createdAt: new Date().toISOString(),
    clicks: 0,
  };

  const linksCollectionRef = collection(db, 'users', 'anonymous', 'links');
  const docRef = await addDoc(linksCollectionRef, newDoc);
  return docRef.id;
}

/**
 * Firestore (users/anonymous/links) 단발성 데이터 조회 (getDocs)
 * - createdAt 기준 최신순 정렬
 */
export async function getAnonymousLinks(): Promise<LinkItem[]> {
  const linksCollectionRef = collection(db, 'users', 'anonymous', 'links');
  const q = query(linksCollectionRef, orderBy('createdAt', 'desc'));

  let snapshot;
  try {
    snapshot = await getDocs(q);
  } catch {
    snapshot = await getDocs(linksCollectionRef);
  }

  const items: LinkItem[] = [];
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    items.push({
      id: docSnap.id,
      title: data.title || '제목 없음',
      description: data.description || '',
      url: data.url || '#',
      category: data.category || '기타',
      tags: Array.isArray(data.tags) ? data.tags : [],
      favicon: data.favicon || undefined,
      isFavorite: !!data.isFavorite,
      createdAt: parseCreatedAt(data.createdAt),
      clicks: typeof data.clicks === 'number' ? data.clicks : 0,
    });
  });

  // createdAt 기준 최신순 정렬
  items.sort(
    (a, b) => getCreatedAtMillis(b.createdAt) - getCreatedAtMillis(a.createdAt)
  );

  return items;
}

/**
 * 링크 클릭 수 1 증가 (Firestore 문서인 경우 DB 업데이트)
 */
export async function incrementLinkClicks(id: string | number): Promise<void> {
  if (typeof id !== 'string') return;
  try {
    const linkDocRef = doc(db, 'users', 'anonymous', 'links', id);
    await updateDoc(linkDocRef, {
      clicks: increment(1),
    });
  } catch (error) {
    console.warn(`Failed to increment clicks for link ${id}:`, error);
  }
}

/**
 * 즐겨찾기 토글 (Firestore 문서인 경우 DB 업데이트)
 */
export async function toggleLinkFavoriteInFirestore(
  id: string | number,
  currentFavorite: boolean
): Promise<void> {
  if (typeof id !== 'string') return;
  try {
    const linkDocRef = doc(db, 'users', 'anonymous', 'links', id);
    await updateDoc(linkDocRef, {
      isFavorite: !currentFavorite,
    });
  } catch (error) {
    console.warn(`Failed to toggle favorite for link ${id}:`, error);
  }
}

/**
 * Firestore 링크 삭제
 */
export async function deleteLinkFromFirestore(id: string): Promise<void> {
  try {
    const linkDocRef = doc(db, 'users', 'anonymous', 'links', id);
    await deleteDoc(linkDocRef);
  } catch (error) {
    console.error(`Failed to delete link ${id}:`, error);
    throw error;
  }
}

/**
 * 기존 더미 링크(DUMMY_LINKS)를 Firestore (users/anonymous/links)로 일괄 마이그레이션(초기 시딩)
 */
export async function seedDummyLinksToFirestore(): Promise<number> {
  const linksCollectionRef = collection(db, 'users', 'anonymous', 'links');
  let count = 0;

  for (const dummy of DUMMY_LINKS) {
    await addDoc(linksCollectionRef, {
      title: dummy.title,
      description: dummy.description,
      url: dummy.url,
      category: dummy.category,
      tags: dummy.tags,
      favicon: dummy.favicon || getFaviconUrl(dummy.url),
      isFavorite: dummy.isFavorite,
      createdAt: dummy.createdAt,
      clicks: dummy.clicks || 0,
    });
    count++;
  }

  return count;
}
