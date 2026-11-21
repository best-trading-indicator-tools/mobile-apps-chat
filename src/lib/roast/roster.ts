import 'server-only';
import { PERSONA_ROSTER } from '../founders';
/** Mentors the roast pages may hand off to (slug, display name, avatar). */
export const roastRoster = () => PERSONA_ROSTER.map(({ slug, name, avatar }) => ({ slug, name, avatar }));
