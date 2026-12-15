import { useCallback, useEffect, useState } from 'react';
import { loadRiskAssessment } from './riskAssessmentApi.js';
export default function useRiskAssessment(api) {
  const [state, setState] = useState({ status: 'loading', profiles: null });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading', profiles: null });
    loadRiskAssessment(api, controller.signal).then(next => { if (!controller.signal.aborted) setState(next); }).catch(error => {
      if (!controller.signal.aborted && error.name !== 'AbortError') setState({ status: 'error', profiles: null, error: 'Could not load profiles.' });
    });
    return () => controller.abort();
  }, [api, revision]);
  const reload = useCallback(() => setRevision(value => value + 1), []);
  const invalidate = useCallback(() => setState({ status: 'blocked', profiles: null }), []);
  const accept = useCallback(profile => setState(previous => ({ status: 'ready', profiles: [profile, ...(previous.profiles || []).filter(item => item.riskProfileId !== profile.riskProfileId)] })), []);
  return { ...state, reload, invalidate, accept };
}
