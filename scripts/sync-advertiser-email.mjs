import { readFile } from 'node:fs/promises';

// Only these two email templates and subjects are managed here. SMTP credentials,
// redirects, expiry and all other project settings remain managed in Supabase.
const project = 'sricvqwspemvfsodklle';
const template = await readFile(new URL('../supabase/templates/advertiser-sign-in.html', import.meta.url), 'utf8');
const desired = {
  mailer_subjects_confirmation: 'Your Sauce workspace is ready',
  mailer_subjects_magic_link: 'Your sign-in link to Sauce',
  mailer_templates_confirmation_content: template,
  mailer_templates_magic_link_content: template,
};
const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) throw new Error('Set SUPABASE_ACCESS_TOKEN privately to check or apply the hosted email templates.');
if (process.argv.slice(2).some(arg => !['--check', '--apply'].includes(arg))) throw new Error('Usage: node scripts/sync-advertiser-email.mjs [--check | --apply]');
if (!template.includes('{{ .ConfirmationURL }}') || !template.includes('{{ .Token }}')) throw new Error('The email must preserve both sign-in methods.');

async function config(method = 'GET', body) {
  const response = await fetch(`https://api.supabase.com/v1/projects/${project}/config/auth`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(30_000),
  });
  // Never print the returned auth configuration: it may contain SMTP credentials.
  if (!response.ok) throw new Error(`Supabase auth configuration request failed (${response.status}).`);
  return response.json();
}

const before = await config();
if (before.mailer_otp_exp !== 600) throw new Error('The live OTP expiry does not match the 10 minutes stated in the email. Reconcile the copy before applying.');
if (!['https://gimmethesauce.com', 'https://gimmethesauce.com/advertise/dashboard'].includes(before.site_url)) throw new Error('Unexpected project sign-in destination. Review it before applying.');
const changed = Object.keys(desired).filter(key => before[key] !== desired[key]);
if (!changed.length) {
  console.log('Signup and sign-in email templates match the source.');
} else if (process.argv.includes('--apply')) {
  await config('PATCH', desired);
  const after = await config();
  if (Object.keys(desired).some(key => after[key] !== desired[key])) throw new Error('The saved templates do not match the source.');
  console.log('Applied and verified both Sauce email templates and subjects.');
} else {
  console.error(`Hosted email templates differ: ${changed.join(', ')}. Use --apply to publish.`);
  process.exitCode = 1;
}
