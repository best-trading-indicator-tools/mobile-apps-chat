import {checkNumbers} from './creator-deal';
import {addMonths,validDate} from './payback-model';
export type PricingPlan={name:string;term:'weekly'|'monthly'|'annual';price:number;share:number;churn:number};
export type PricingInput={start:string;customers:number;months:number;fee:number;fixedFee:number;refund:number;service:number;plans:PricingPlan[]};
export const PRICING_DEFAULTS:PricingInput={start:'2026-11-01',customers:100,months:12,fee:15,fixedFee:0,refund:0,service:1,plans:[{name:'Monthly',term:'monthly',price:10,share:70,churn:8},{name:'Annual',term:'annual',price:60,share:30,churn:35}]};
const DAY=86400000;
export const monthlyPrice=(p:PricingPlan)=>p.price*(p.term==='weekly'?52/12:p.term==='annual'?1/12:1);
export function subscriptionPricing(s:PricingInput){
  checkNumbers(s as unknown as Record<string,number>,{customers:[1,1e7],months:[1,24],fee:[0,100],fixedFee:[0,1000],refund:[0,100],service:[0,1e6]});
  if(!validDate(s.start)||!Number.isInteger(s.months)||!Number.isInteger(s.customers))throw Error('Use a valid start date and whole customer/month counts.');
  if(!Array.isArray(s.plans)||s.plans.length<1||s.plans.length>4)throw Error('Use one to four recurring offers.');
  for(const p of s.plans){if(typeof p.name!=='string'||!p.name.trim()||p.name.length>40||!['weekly','monthly','annual'].includes(p.term))throw Error('Each offer needs a name and a supported billing period.');checkNumbers(p as unknown as Record<string,number>,{price:[0,1e6],share:[0,100],churn:[0,100]});}
  if(Math.abs(s.plans.reduce((a,p)=>a+p.share,0)-100)>1e-7)throw Error('New-customer shares must add up to 100%.');
  const start=Date.parse(s.start),end=addMonths(start,s.months),days=Math.round((end-start)/DAY);
  const totals=Array.from({length:days},()=>({cash:0,cost:0,mrr:0,active:0}));
  const offers=s.plans.map(p=>{
    const renewals=new Map<number,{cash:number;active:number}>();
    for(let n=0;n<110;n++){
      const at=p.term==='weekly'?start+n*7*DAY:addMonths(start,n*(p.term==='annual'?12:1));if(at>=end)break;
      const active=Math.pow(1-p.churn/100,n);renewals.set(Math.round((at-start)/DAY),{active,cash:active*(p.price*(1-s.refund/100)*(1-s.fee/100)-s.fixedFee)});
    }
    let active=1,cash=0,cost=0;
    const count=s.customers*p.share/100;
    for(let d=0;d<days;d++){
      const renewal=renewals.get(d);if(renewal){active=renewal.active;cash+=renewal.cash;totals[d].cash+=renewal.cash*count;}
      const date=new Date(start+d*DAY);const monthDays=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
      const dayCost=active*s.service/monthDays;cost+=dayCost;totals[d].cost+=dayCost*count;totals[d].mrr+=active*monthlyPrice(p)*count;totals[d].active+=active*count;
    }
    return {...p,monthly:monthlyPrice(p),initialCustomers:count,netCashPerCustomer:cash,servicePerCustomer:cost,contributionPerCustomer:cash-cost,endingCustomers:active*count};
  });
  let cash=0,cost=0;const rows:Array<{month:number;cash:number;cost:number;contribution:number;mrr:number;active:number}>=[];
  for(let d=0;d<days;d++){cash+=totals[d].cash;cost+=totals[d].cost;const monthIndex=rows.length+1;if(start+(d+1)*DAY===addMonths(start,monthIndex))rows.push({month:monthIndex,cash,cost,contribution:cash-cost,mrr:totals[d].mrr,active:totals[d].active});}
  const monthly=s.plans.find(p=>p.term==='monthly'&&p.price>0);
  const annual=s.plans.find(p=>p.term==='annual');
  return {offers,rows,startingMrr:totals[0].mrr,firstCash:totals[0].cash,cash,cost,contribution:cash-cost,endingMrr:totals.at(-1)!.mrr,discount:monthly&&annual?(1-annual.price/(monthly.price*12))*100:null,comparisonName:monthly?.name};
}
