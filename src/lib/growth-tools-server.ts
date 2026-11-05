import 'server-only';
import { GROWTH_TOOLS, type GrowthTool } from './growth-tools';
import { isReleasedToolPath } from './tool-calendar';
import { publicationDay } from './blog-calendar';
const queued:GrowthTool[]=[
  {slug:'ai-app-profit',name:'AI App → Profit',eyebrow:'Usage economics',description:'See what heavy users and free accounts do to your margin. Find a price and usage cap your costs can support.',short:'Can your price survive heavy users?',image:'/tool-art/ai-app-profit.svg',alt:'A usage budget showing how regular and heavy AI usage consume a subscription.',accent:'mint'},
];
export function publicGrowthTools(today=publicationDay()):GrowthTool[] { return [...GROWTH_TOOLS,...queued.filter(t=>isReleasedToolPath('/tools/'+t.slug,today))]; }
