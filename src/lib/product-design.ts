/** The same design intent drives directory matching and in-conversation invitations. */
export const PRODUCT_DESIGN_MENTOR = 'tim-gabe';

const designTerms = /\b(?:product design|app design|saas design|premium design|premium (?:ui|ux|look)|design premium|design produit|design d une (?:app|application|interface)|visual (?:hierarchy|design|identity)|interface design|interaction design|design system|ui ux|ux ui|ui design|ux design|screen layout|microinteractions?|typography|typographie|hierarchie visuelle)\b/;
const appearance = /\b(?:looks?|feels?|seems?|parait|semble)\s+(?:(?:more|too|so|really|plus|trop)\s+)?(?:premium|polished|generic|cheap|professional|haut de gamme|generique)\b/;
const frenchAppearance = /\brendre\b.{0,35}\b(?:plus premium|plus pro|haut de gamme|moins generique)\b/;
const makePremium = /\bmake (?:my |our |the |this )?(?:app|saas|product|interface|dashboard|site|website|screen) (?:more |less )?(?:premium|polished|generic)\b/;
const designOfScreen = /\bdesign (?:of|for|de) (?:a |an |the |our |my |mon |notre |cette |l )?(?:mobile |web )?(?:app|appli|application|saas|product|produit|interface|dashboard|screen|ecran)\b/;
const screenSubject = /\b(?:app|appli|application|saas|site|website|interface|screen|ecran|dashboard|ui|ux|product|produit|onboarding|design|layout)\b/;
const screenChange = /\b(?:redesign|restyle|polish|redessiner|moderniser|improve the look of)\b/;
const reviewUI = /\b(?:audit|critique|review|roast)\b.{0,35}\b(?:ui|ux|layout|interface|screen|dashboard|screenshots?|maquette)\b/;

export function isProductDesignQuestion(question: string): boolean {
  const text = question.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  return designTerms.test(text) || designOfScreen.test(text) || reviewUI.test(text) || makePremium.test(text)
    || (screenSubject.test(text) && (appearance.test(text) || frenchAppearance.test(text) || screenChange.test(text)))
    || /\b(?:look|feel)(?:s)? (?:more |too )?(?:premium|polished|generic)\b/.test(text);
}

type DesignTurn = { role: 'user' | 'assistant'; content: string; replyStatus?: string };

export function canOfferProductDesigner(messages: readonly DesignTurn[], active: readonly string[]): boolean {
  const lastUser = messages.findLastIndex(turn => turn.role === 'user');
  if (lastUser < 0 || active.includes(PRODUCT_DESIGN_MENTOR) || !isProductDesignQuestion(messages[lastUser].content)) return false;
  return !messages.some(turn => turn.role === 'user'
    && /(?:don.t|do not|no need to|stop|skip|without|pas|sans).{0,32}\bTim(?: Gabe)?\b/i.test(turn.content))
    && !messages.slice(0, lastUser).some(turn => turn.role === 'assistant' && /(?:\/chat\/tim-gabe\b|\bTim Gabe\b)/i.test(turn.content));
}

/** Supply an actionable invitation when a complete answer omitted the normal chat link. */
export function showProductDesignAction(messages: readonly DesignTurn[], active: readonly string[], voice = false): boolean {
  if (!canOfferProductDesigner(messages, active)) return false;
  const replies = messages.slice(messages.findLastIndex(turn => turn.role === 'user') + 1);
  return replies.some(turn => turn.role === 'assistant' && turn.content.trim() && (!turn.replyStatus || turn.replyStatus === 'complete'))
    && (voice || !replies.some(turn => /\/chat\/tim-gabe\b/.test(turn.content)));
}
