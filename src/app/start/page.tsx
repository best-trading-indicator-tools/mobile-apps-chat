import type { Metadata } from 'next';
import { ProblemBrief } from '@/components/ProblemBrief';
import { chatPersona, PERSONA_ROSTER } from '@/lib/founders';
export const metadata: Metadata = { title: 'Find the right mentors', description: 'Describe your product problem and build a focused team of AI mentors.' };
// The matcher never reads the source libraries; sent for the whole roster they made this page 1.7 MB of HTML.
const ROSTER = PERSONA_ROSTER.map(founder => chatPersona(founder));
export default function StartPage() { return <ProblemBrief roster={ROSTER} />; }
