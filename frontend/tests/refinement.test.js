import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError } from '../src/api/client.js';
import { createOperationGate } from '../src/api/operationGate.js';
import { loadTracker } from '../src/features/ipo/ipoApi.js';
import { loadFundWorkspace, loadFunds } from '../src/features/mutual-funds/mutualFundApi.js';
import { loadSip } from '../src/features/sip-holdings/sipHoldingApi.js';
import { loadRiskAssessment } from '../src/features/risk-assessment/riskAssessmentApi.js';
import { loadScoringIpos } from '../src/features/ipo-scoring/ipoScoringApi.js';
import { loadDecisionJournal } from '../src/features/decision-journal/decisionJournalApi.js';
import { deriveOverview, formatDate, loadOverview } from '../src/features/overview/overviewData.js';
import { loadProfile } from '../src/features/profile/profileApi.js';
import { validScore } from '../src/features/ipo-scoring/ipoScoringModel.js';

const denied = async () => { throw new ApiError('Permission denied for this resource.', 403); };
const ipo = { ipoId: 1, companyName: 'Test issue' };
const fund = { fundId: 'F1', fundName: 'Test scheme', amc: 'Test house' };
const holding = { holdingId: 'H1', mutualFundId: 'F1' };

test('403 remains a permission error in every feature loader, never an expired session', async () => {
  const results = await Promise.all([
    loadTracker({ listIpos: denied, listApplications: denied }), loadFunds({ list: denied }),
    loadSip({ list: denied }, null), loadRiskAssessment({ list: denied }),
    loadScoringIpos({ list: denied }), loadDecisionJournal({ list: denied, ipos: denied }),
    loadProfile({ user: denied, risk: denied }, 1), loadOverview({ request: denied }),
  ]);
  for (const result of results) assert.equal(result.status, 'error');
});

test('permission failure preserves independently loaded resources', async () => {
  const tracker = await loadTracker({ listIpos: async () => [ipo], listApplications: denied });
  assert.deepEqual(tracker.ipos, [ipo]); assert.equal(tracker.applications, null);
  assert.match(tracker.errors.applications, /Permission/);
  const funds = await loadFundWorkspace({ list: async () => [fund] }, { list: denied });
  assert.deepEqual(funds.funds, [fund]); assert.equal(funds.sipStatus, 'error');
  const sips = await loadSip({ list: async () => [holding] }, { list: denied });
  assert.deepEqual(sips.holdings, [holding]); assert.equal(sips.funds, null);
  const overview = await loadOverview({ request: path => path === '/journal/me' ? denied() : Promise.resolve([]) });
  assert.equal(overview.status, 'ready'); assert.equal(overview.resources.journals.statusCode, 403);
  assert.deepEqual(overview.resources.holdings.data, []);
});

test('fund loader rejects malformed consumed fields and duplicate IDs', async () => {
  for (const records of [[{ ...fund, amc: {} }], [{ ...fund, fundName: 12 }], [{ ...fund, category: [] }], [{ ...fund, nav: true }], [fund, fund]]) {
    assert.equal((await loadFunds({ list: async () => records })).status, 'error');
  }
  assert.equal((await loadFunds({ list: async () => [{ fundId: 'legacy', fundName: null }] })).status, 'ready');
});

test('SIP loader rejects malformed names, amounts and duplicate IDs before filtering', async () => {
  for (const records of [[{ ...holding, mutualFundName: {} }], [{ ...holding, frequency: {} }], [{ ...holding, investedAmount: [] }], [holding, holding]]) {
    assert.equal((await loadSip({ list: async () => records }, null)).status, 'error');
  }
});

test('IPO list validation rejects invalid company data and application identities', async () => {
  for (const records of [[{ ...ipo, companyName: {} }], [ipo, ipo], [{ ...ipo, price: true }]]) {
    const result = await loadTracker({ listIpos: async () => records, listApplications: async () => [] });
    assert.equal(result.ipos, null); assert.deepEqual(result.applications, []);
  }
  const result = await loadTracker({ listIpos: async () => [ipo], listApplications: async () => [{ applicationId: 'A1', ipoId: 1, companyName: {} }] });
  assert.deepEqual(result.ipos, [ipo]); assert.equal(result.applications, null);
});

test('Overview rejects non-text journal notes instead of crashing while trimming', async () => {
  const result = await loadOverview({ request: async path => path === '/journal/me' ? [{ content: { unexpected: true } }] : [] });
  assert.equal(result.resources.journals.status, 'error');
  assert.deepEqual(result.resources.holdings.data, []);
});

test('Overview never displays infinite contribution totals or normalised impossible dates', () => {
  const model = deriveOverview({ holdings: { status: 'ready', data: [
    { mutualFundId: 'F1', investedAmount: 1e308, sipAmount: 1e308, frequency: 'MONTHLY' },
    { mutualFundId: 'F2', investedAmount: 1e308, sipAmount: 1e308, frequency: 'MONTHLY' },
  ] } });
  assert.equal(model.sipInvested, null); assert.equal(model.contributions[0].amount, null);
  assert.equal(model.topHoldings, null); assert.equal(formatDate('2026-02-30T10:00:00'), 'Date not recorded');
});

test('profile treats malformed risk history as an error, not an empty assessment', async () => {
  const user = { userId: 1, name: 'Test', email: 'test@example.invalid', role: 'USER' };
  const result = await loadProfile({ user: async () => user, risk: async () => [null] }, 1);
  assert.equal(result.status, 'ready'); assert.deepEqual(result.user, user);
  assert.equal(result.profiles, null); assert.ok(result.errors.risk);
});

test('scoring validation rejects unusable identity, display fields and boolean scores', () => {
  const score = { scoreLogId: 'S1', ipoId: 1, companyName: 'Test', totalScore: 50, gmpScore: 10, subscriptionScore: 10, fundamentalScore: 10, sectorScore: 10, historicalScore: 10, verdict: 'WATCH' };
  assert.equal(validScore(score), true);
  for (const changes of [{ scoreLogId: '' }, { companyName: {} }, { ipoId: {} }, { ipoId: -1 }, { totalScore: true }, { sectorScore: [] }]) {
    assert.equal(!!validScore({ ...score, ...changes }), false);
  }
});

test('write gate rejects rapid duplicate submissions and allows a later explicit retry', () => {
  const gate = createOperationGate();
  const first = gate.begin(); assert.ok(first); assert.equal(gate.begin(), null);
  assert.equal(gate.current(first), true); assert.equal(gate.finish(first), true);
  assert.equal(gate.current(first), false); assert.ok(gate.begin());
});

test('delayed success and failure cannot update a switched account or API workspace', async () => {
  for (const reject of [false, true]) {
    let revision = 1, release, feedback = 0;
    const gate = createOperationGate(() => revision === 1), ticket = gate.begin();
    const response = new Promise((resolve, fail) => { release = reject ? fail : resolve; });
    const task = (async () => {
      try { await response; if (gate.current(ticket)) feedback++; }
      catch { if (gate.current(ticket)) feedback++; }
      finally { if (gate.finish(ticket)) feedback++; }
    })();
    revision = 2; release(); await task;
    assert.equal(feedback, 0); assert.equal(gate.begin(), null);
  }
});

test('unmount/StrictMode cancellation invalidates an old write without unlocking a newer write', () => {
  const gate = createOperationGate(), old = gate.begin(); gate.cancel();
  const current = gate.begin(); assert.ok(current); assert.equal(gate.finish(old), false);
  assert.equal(gate.current(current), true); assert.equal(gate.begin(), null);
});
