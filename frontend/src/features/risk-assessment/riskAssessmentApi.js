import { requestJson, ApiError } from '../../api/client.js';
import { validProfile } from './riskAssessmentModel.js';
export function createRiskAssessmentApi({ request, ...options } = {}) {
  const send = request || ((path, init) => requestJson(path, { ...options, ...init }));
  return {
    list: signal => send('/risk-profiles/me', { signal }),
    assess: body => send('/risk-profiles/me', { method: 'POST', body }),
  };
}
export async function loadRiskAssessment(api, signal) {
  if (!api) return { status: 'blocked', profiles: null };
  try {
    const profiles = await api.list(signal);
    if (!Array.isArray(profiles) || !profiles.every(validProfile)) throw new ApiError('The server returned an invalid risk-profile response.');
    return { status: 'ready', profiles };
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return { status: error.status === 401 ? 'blocked' : 'error', profiles: null, error: error.message || 'Could not load your risk profiles.' };
  }
}
