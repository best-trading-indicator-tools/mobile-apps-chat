import { jsonResponse, questionsDataset } from '@/lib/seo/datasets';

export function GET() {
  return jsonResponse('questions', questionsDataset());
}
