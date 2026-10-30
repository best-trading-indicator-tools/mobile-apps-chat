import { withDeadline } from './with-deadline';

export async function requestMentorMatch(body: object, apiKey: string, signal: AbortSignal, timeoutMs = 30_000): Promise<unknown> {
  try {
    return await withDeadline(async requestSignal => {
      const response = await fetch('/api/advice-route', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify(body), signal: requestSignal,
      });
      let data;
      try { data = await response.json(); }
      catch { throw new Error('The matching service returned an incomplete response. Please try again.'); }
      if (!response.ok) throw new Error(typeof data?.error === 'string' ? data.error : 'Could not match mentors. Please try again.');
      return data?.route;
    }, timeoutMs, signal);
  } catch (error) {
    if (signal.aborted) throw error;
    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new Error('Matching took too long. Try again, or use a quick match below. Your description is still here.');
    }
    if (error instanceof TypeError) throw new Error('Could not reach the matching service. Check your connection and try again.');
    throw error;
  }
}
