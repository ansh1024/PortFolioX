import { validIpo, validApplication } from './ipoModel.js';
import { uniqueRecords } from '../../api/recordValidation.js';
import { requestJson, ApiError } from '../../api/client.js';
const id = value => encodeURIComponent(String(value));
// A future authenticated caller provides headers/baseUrl or an authenticated transport.
// Creating this adapter alone does not connect it to the real Tracker route.
export function createIpoApi({ request, ...options } = {}) {
  const send = request || ((path, init) => requestJson(path, { ...options, ...init }));
  return {
    listIpos: ({ signal } = {}) => send('/ipos', { signal }),
    listApplications: ({ signal } = {}) => send('/ipo-applications', { signal }),
    getIpo: (ipoId, { signal } = {}) => send(`/ipos/${id(ipoId)}`, { signal }),
    createIpo: body => send('/ipos', { method: 'POST', body }),
    updateIpo: (ipoId, body) => send(`/ipos/${id(ipoId)}`, { method: 'PUT', body }),
    deleteIpo: ipoId => send(`/ipos/${id(ipoId)}`, { method: 'DELETE' }),
    apply: (ipoId, lotsApplied) => send(`/ipo-applications?${new URLSearchParams({ ipoId, lotsApplied })}`, { method: 'POST' }),
    deleteApplication: applicationId => send(`/ipo-applications/${id(applicationId)}`, { method: 'DELETE' }),
    score: ipoId => send(`/ipos/${id(ipoId)}/score`, { method: 'POST' }),
  };
}
export async function loadTracker(api, signal) {
  if (!api) return { status: 'blocked', ipos: null, applications: null, errors: {} };
  const entries = await Promise.all([['ipos', 'listIpos', validIpo, 'ipoId'], ['applications', 'listApplications', validApplication, 'applicationId']].map(async ([key, method, valid, idKey]) => {
    try {
      const data = await api[method]({ signal });
      if (!uniqueRecords(data, valid, idKey)) throw new ApiError('The server returned an unexpected record format.');
      return [key, data, null];
    } catch (error) { if (error.name === 'AbortError') throw error; return [key, null, error]; }
  }));
  if (entries.some(([, , error]) => error?.status === 401)) return { status: 'blocked', ipos: null, applications: null, errors: {} };
  return { status: entries.every(([, , error]) => error) ? 'error' : 'ready',
    ...Object.fromEntries(entries.map(([key, data]) => [key, data])),
    errors: Object.fromEntries(entries.filter(([, , error]) => error).map(([key, , error]) => [key, error.message])) };
}
