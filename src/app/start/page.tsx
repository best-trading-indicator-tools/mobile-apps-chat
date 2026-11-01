import type { Metadata } from 'next';
import { ProblemBrief } from '@/components/ProblemBrief';
import { PERSONA_ROSTER } from '@/lib/founders';
export const metadata: Metadata = { title: 'Find the right mentors', description: 'Describe your product problem and build a focused team of AI mentors.' };
export default function StartPage() { return <ProblemBrief roster={PERSONA_ROSTER} />; }
