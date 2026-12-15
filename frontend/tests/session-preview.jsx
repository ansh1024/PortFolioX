// Browser regression fixture only. No requests, credentials or backend writes.
import React, { StrictMode, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/manrope';
import '@fontsource-variable/dm-sans';
import '../src/styles/tokens.css';
import '../src/styles/globals.css';
import DashboardLayout from '../src/layouts/DashboardLayout.jsx';
import IpoScoringPage from '../src/pages/IpoScoringPage.jsx';
import { ApiError } from '../src/api/client.js';
import '../src/styles/polish.css';

function Harness() {
  const [account, setAccount] = useState(1);
  const [calls, setCalls] = useState(0);
  const pending = useRef([]);
  const api = useMemo(() => ({
    list: async () => [{ ipoId: account, companyName: `TEST Account ${account} issue` }],
    score: id => {
      setCalls(value => value + 1);
      return new Promise((resolve, reject) => pending.current.push({ account, id, resolve, reject }));
    },
  }), [account]);
  function release(forbidden = false) {
    const requests = pending.current.splice(0);
    for (const request of requests) {
      if (forbidden) request.reject(new ApiError('TEST permission denied; the account is still connected.', 403));
      else request.resolve({ scoreLogId: `TEST-${request.account}`, ipoId: Number(request.id), companyName: `TEST Account ${request.account} issue`, totalScore: 50, gmpScore: 10, subscriptionScore: 10, fundamentalScore: 10, sectorScore: 10, historicalScore: 10, verdict: 'WATCH', calculatedAt: '2026-11-05T12:00:00' });
    }
  }
  return <><p>TEST HARNESS · Synthetic delayed responses · No backend requests</p><div>
    <button onClick={() => setAccount(value => value + 1)}>Switch fixture account</button>
    <button onClick={() => release()}>Release pending success</button>
    <button onClick={() => release(true)}>Release pending 403</button>
    <output aria-label="Fixture write count">{calls}</output>
  </div><MemoryRouter initialEntries={['/dashboard/ipo-scoring']}><Routes><Route element={<DashboardLayout />}><Route path="/dashboard/ipo-scoring" element={<IpoScoringPage api={api} />} /></Route></Routes></MemoryRouter></>;
}
createRoot(document.getElementById('root')).render(<StrictMode><Harness /></StrictMode>);
