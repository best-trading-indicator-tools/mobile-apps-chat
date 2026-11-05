export const CREATOR_DEFAULTS = { payers: 50, gross: 48, refund: 10, fee: 15, service: 6, other: 0, flat: 1000, retainer: 600, months: 1, hybridShare: 20, shareOnly: 40, netBasis: 1, views: 100000, days: 90 };
export type CreatorInput = typeof CREATOR_DEFAULTS;
export function checkNumbers(value: Record<string, number>, limits: Record<string, readonly [number, number]>) {
  for (const [key, [min, max]] of Object.entries(limits)) if (!Number.isFinite(value[key]) || value[key] < min || value[key] > max) throw Error(`Check ${key}: enter a number from ${min} to ${max}.`);
}
export function creatorDeal(s: CreatorInput) {
  checkNumbers(s, { payers:[0,1e7], gross:[0,1e6], refund:[0,100], fee:[0,100], service:[0,1e6], other:[0,1e7], flat:[0,1e7], retainer:[0,1e7], months:[1,36], hybridShare:[0,100], shareOnly:[0,100], netBasis:[0,1], views:[0,1e10], days:[1,1095] });
  if (![s.payers,s.months,s.days].every(Number.isInteger) || ![0,1].includes(s.netBasis)) throw Error('Payers, months and days must be whole numbers.');
  const retained = s.gross*(1-s.refund/100);
  const receipts = retained*(1-s.fee/100);
  const basis = s.netBasis ? receipts : retained;
  const baseContribution = receipts-s.service;
  const offers = [{ name:'Fixed fee',fixed:s.flat,share:0 }, { name:'Retainer + share',fixed:s.retainer*s.months,share:s.hybridShare }, { name:'Revenue share only',fixed:0,share:s.shareOnly }].map(offer => {
    const variableCreator = basis*offer.share/100;
    const contribution = baseContribution-variableCreator;
    const fixed = offer.fixed+s.other;
    const breakEven = contribution > 0 ? Math.ceil(Math.max(0,fixed/contribution-1e-10)) : contribution === 0 && fixed === 0 ? 0 : null;
    return { ...offer, contribution, breakEven, creatorCost:offer.fixed+variableCreator*s.payers, balance:contribution*s.payers-fixed, maxFixed:s.payers*contribution-s.other, requiredViewRate:breakEven !== null && s.views > 0 ? breakEven/s.views*100 : null };
  });
  return { receipts, baseContribution, offers };
}
