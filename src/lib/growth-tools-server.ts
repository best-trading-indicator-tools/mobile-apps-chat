import 'server-only';
import { GROWTH_TOOLS, type GrowthTool } from './growth-tools';
import { isReleasedToolPath, TOOL_RELEASES } from './tool-calendar';
import { publicationDay } from './blog-calendar';
const queued:GrowthTool[]=[
  {slug:'subscription-pricing',name:'Subscription Pricing',eyebrow:'Offer economics',description:'Compare weekly, monthly and annual offers. See how plan mix and renewal losses change cash, MRR and contribution.',short:'Which offer is worth testing?',image:'/tool-art/subscription-pricing.svg',alt:'Monthly and annual subscription timelines with different first receipts and service obligations.',accent:'orange'},
  {slug:'ai-app-profit',name:'AI App → Profit',eyebrow:'Usage economics',description:'See what heavy users and free accounts do to your margin. Find a price and usage cap your costs can support.',short:'Can your price survive heavy users?',image:'/tool-art/ai-app-profit.svg',alt:'A usage budget showing how regular and heavy AI usage consume a subscription.',accent:'mint'},
  {slug:'influencer-profit',name:'Influencer → Profit',eyebrow:'Influencer marketing',description:'Turn a creator’s views into installs, trials and paying subscribers. See whether their fee, view bonus and revenue share pay off.',short:'Is this creator worth paying?',image:'/tool-art/influencer-profit.svg',alt:'A creator campaign funnel from views to paying subscribers, compared with the creator’s pay.',accent:'mint'},
];
export function publicGrowthTools(today=publicationDay()):GrowthTool[] { return [...GROWTH_TOOLS,...queued.filter(t=>isReleasedToolPath('/tools/'+t.slug,today)).sort((a,b)=>TOOL_RELEASES[a.slug].localeCompare(TOOL_RELEASES[b.slug])||a.slug.localeCompare(b.slug))]; }
