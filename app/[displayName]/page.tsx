import { notFound } from 'next/navigation';
import PublicProfileClient from '../../components/PublicProfileClient';

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ displayName: string }>;
}) {
  const { displayName } = await params;

  let decodedDisplayName = '';
  try {
    decodedDisplayName = decodeURIComponent(displayName).trim();
  } catch {
    notFound();
  }

  if (!decodedDisplayName || /[\/\\]/.test(decodedDisplayName)) {
    notFound();
  }

  return <PublicProfileClient displayName={decodedDisplayName} />;
}
