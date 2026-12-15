import { useSyncExternalStore } from 'react';
import { authSession } from '../api/authSession.js';

export default function useSessionRevision() {
  return useSyncExternalStore(authSession.subscribe, authSession.getSnapshot, authSession.getSnapshot).revision;
}
