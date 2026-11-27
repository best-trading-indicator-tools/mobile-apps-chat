// Dynamic guide pages (glossary terms, questions, course modules and chapters) that articles may link to.
// The blog link audit accepts these paths in addition to the static routes (docs/blog-editorial.md, link rules).
import { writeFileSync } from 'node:fs';
import { GLOSSARY } from '../src/lib/seo/glossary';
import { questionTopics, topicHubPath } from '../src/lib/seo/questions';
import { COURSE_IDS } from '../src/lib/course';
import { CHAPTERS } from '../src/lib/course-chapters';

const paths = [
  ...GLOSSARY.map(term => '/glossary/' + term.slug),
  ...questionTopics().map(p => topicHubPath(p.slug)),
  ...COURSE_IDS.map(id => '/course/' + id),
  ...Object.entries(CHAPTERS).flatMap(([step, chapters]) => chapters.map(c => '/course/' + step + '/' + c.id)),
];
writeFileSync('src/data/guide-paths.generated.json', JSON.stringify([...new Set(paths)].sort()) + '\n');
console.log(`Prepared ${paths.length} glossary, question and course paths for the link audit.`);
