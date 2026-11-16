import { benchmarkDataset, csvResponse } from '@/lib/seo/datasets';

export function GET() {
  return csvResponse('benchmarks', benchmarkDataset());
}
