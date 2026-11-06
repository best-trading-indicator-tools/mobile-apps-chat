import { connection } from 'next/server';
import { workspaceResourceMetadata } from '@/lib/workspace/mcp';
export async function GET() {
  // Deployment-specific account settings are available at request time.
  await connection();
  return Response.json(workspaceResourceMetadata(), {
    headers: { 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' },
  });
}
