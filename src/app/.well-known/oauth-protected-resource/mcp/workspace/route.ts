import { workspaceResourceMetadata } from '@/lib/workspace/mcp';
export function GET(){return Response.json(workspaceResourceMetadata(),{headers:{'Cache-Control':'no-store','Access-Control-Allow-Origin':'*'}});}
