import { jsonResponse, revenueDataset } from '@/lib/seo/datasets';

export function GET() {
  return jsonResponse('revenue-index', revenueDataset());
}
