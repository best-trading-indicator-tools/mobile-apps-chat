'use client';

import { MODES, type ModeId } from '@/lib/mode-catalog';
import { ChoicePicker } from './ChoicePicker';

const samples: Record<ModeId, [string, string]> = {
  normal: ['M4 4h16v12H9l-5 4V4Z', 'Move the renewal price beside the trial button. It’s easy to miss below it.'],
  unhinged: ['M2 15h4l3-12 4 18 3-14 2 6h4', 'Your renewal price is playing hide-and-seek. Put it beside the button and let it do its job.'],
  roast: ['M13 2c0 6 3 9 5 6 5 7 1 13-6 13-8 0-11-7-5-13 0 4 2 5 3 5 0-5 3-7 3-11Z', 'Your subscription price has been demoted to fine print. Give it a seat beside the trial button.'],
  deep: ['m2 8 10-5 10 5-10 5-10-5Zm1 5 9 5 9-5m-18 4 9 5 9-5', 'Keep the offer fixed. Move the charge beside the CTA, then compare paid starts per visitor after the trial ends.'],
  angry: ['m14 2-10 12h7l-2 8L21 9h-8l1-7Z', 'Tell people what they’ll pay before asking them to tap. Put the renewal price on the button line.'],
  drama: ['M3 4h17l-1 10-7 7-7-6-2-11Zm3 5 3 1m5 0 3-1m-8 5q3 3 6 0', 'The trial gets the spotlight. The price enters after the curtain falls. Put them in the same scene.'],
  conspiracy: ['m4 17 6-12 10 10-16 2Zm6-12 3 15', 'The button and the charge look unrelated. Test that ordinary explanation before blaming the offer.'],
  hype: ['m2 18 7-7 4 4 9-11m-7 0h7v7', 'You’ve got a clear offer. Put the renewal price beside the button and get this version in front of people.'],
};

const choices = MODES.map(item => ({ id: item.id, label: item.label, detail: item.blurb, icon: samples[item.id][0], preview: samples[item.id][1] }));

export function ReplyModePicker({ mode, onChange, label }: { mode: ModeId; onChange: (mode: ModeId) => void; label: string }) {
  return <ChoicePicker value={mode} options={choices} onChange={onChange} label={label} caption="Mode" title="Reply mode" closeLabel="Close reply modes" />;
}
