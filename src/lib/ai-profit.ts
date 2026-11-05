import { checkNumbers } from './creator-deal';
export const AI_DEFAULTS={price:20,paid:100,typical:100,heavy:1000,heavyShare:10,free:400,freeTasks:5,cost:.02,attempts:1.25,fee:5,fixedFee:.30,service:.50,overhead:100,target:70};
export type AiInput=typeof AI_DEFAULTS;
export function aiProfit(s:AiInput){
  checkNumbers(s,{price:[0,1e6],paid:[0,1e7],typical:[0,1e7],heavy:[0,1e7],heavyShare:[0,100],free:[0,1e7],freeTasks:[0,1e7],cost:[0,1e5],attempts:[1,100],fee:[0,100],fixedFee:[0,1000],service:[0,1e5],overhead:[0,1e9],target:[0,99]});
  if(!Number.isInteger(s.paid)||!Number.isInteger(s.free))throw Error('Paid and free users must be whole numbers.');
  const unit=s.cost*s.attempts;
  const tasks=s.typical*(1-s.heavyShare/100)+s.heavy*s.heavyShare/100;
  const freeCost=s.free*s.freeTasks*unit;
  const freePerPaid=s.paid>0?freeCost/s.paid:null;
  const revenue=s.price*s.paid;
  const aiCost=s.paid*tasks*unit+freeCost;
  const payment=s.paid*(s.price*s.fee/100+s.fixedFee);
  const service=s.paid*s.service;
  const contribution=revenue-aiCost-payment-service;
  const margin=revenue>0?contribution/revenue*100:null;
  const denominator=1-s.fee/100-s.target/100;
  const nonUsage=s.fixedFee+s.service+(freePerPaid??0);
  const minPrice=denominator>0&&s.paid>0?(tasks*unit+nonUsage)/denominator:null;
  const taskBudget=s.price*denominator-nonUsage;
  const cap=s.paid===0||taskBudget<0?null:unit===0?Infinity:Math.floor((taskBudget+1e-10)/unit);
  const perUser=(count:number)=>s.price*(1-s.fee/100)-nonUsage-count*unit;
  return {unit,tasks,freeCost,freePerPaid,revenue,aiCost,payment,service,contribution,margin,profit:contribution-s.overhead,minPrice,cap,typicalContribution:s.paid>0?perUser(s.typical):null,heavyContribution:s.paid>0?perUser(s.heavy):null};
}
