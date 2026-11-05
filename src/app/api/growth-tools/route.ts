import { publicGrowthTools } from '@/lib/growth-tools-server';
export async function GET(){return Response.json(publicGrowthTools(),{headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex'}});}
