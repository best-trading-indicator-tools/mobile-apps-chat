import { handleMcpPost } from '@/lib/integrations/transport';

export { GET, DELETE, OPTIONS } from '@/lib/integrations/transport';
export const maxDuration = 20;

export function POST(request: Request) {
  return handleMcpPost(request, false);
}
