import { csvResponse, revenueDataset } from '@/lib/seo/datasets';

export function GET() {
  return csvResponse('revenue-index', revenueDataset());
}
