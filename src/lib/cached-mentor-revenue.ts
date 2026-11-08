import { cacheLife } from 'next/cache';
import { readMentorRevenue } from './mentor-revenue';

export async function mentorRevenue(slug: string) {
  'use cache';
  cacheLife({ stale: 300, revalidate: 3600, expire: 21600 });
  return readMentorRevenue(slug);
}
