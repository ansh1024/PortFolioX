import { useEffect, useMemo, useRef } from 'react';
import { authSession } from '../api/authSession.js';
import { createOperationGate } from '../api/operationGate.js';
import useSessionRevision from './useSessionRevision.js';

export default function useOperationGate(api, identity = null) {
  const revision = useSessionRevision();
  const latest = useRef(null);
  const gate = useMemo(() => {
    const next = createOperationGate(() => latest.current === next && authSession.getSnapshot().revision === revision);
    return next;
  }, [api, identity, revision]);
  latest.current = gate;
  useEffect(() => () => gate.cancel(), [gate]);
  return gate;
}
