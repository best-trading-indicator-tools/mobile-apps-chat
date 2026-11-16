import { benchmarkDataset, jsonResponse } from '@/lib/seo/datasets';

export function GET() {
  return jsonResponse('benchmarks', benchmarkDataset());
}
