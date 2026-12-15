import { validHolding } from './sipHoldingModel.js';
import { validFund } from '../mutual-funds/mutualFundModel.js';
import { uniqueRecords } from '../../api/recordValidation.js';
import {requestJson} from '../../api/client.js';
export function createSipHoldingApi(options={}){const request=options.request||((path,init)=>requestJson(path,{...options,...init}));const path=id=>`/sip-holdings/${encodeURIComponent(id)}`;return {list:signal=>request('/sip-holdings',{signal}),get:(id,signal)=>request(path(id),{signal}),create:body=>request('/sip-holdings',{method:'POST',body}),update:(id,body)=>request(path(id),{method:'PUT',body}),remove:id=>request(path(id),{method:'DELETE'})};}
export async function loadSip(api, fundApi, signal) {
  if (!api) return { status: 'blocked', holdings: null, funds: null };
  const results = await Promise.allSettled([
    api.list(signal), fundApi ? fundApi.list(signal) : Promise.reject(new Error('Fund catalogue is not connected.')),
  ]);
  for (const result of results) {
    if (result.status !== 'rejected') continue;
    if (result.reason.name === 'AbortError') throw result.reason;
    if (result.reason.status === 401) return { status: 'blocked', holdings: null, funds: null };
  }
  const [holdings, funds] = results.map((result, index) => result.status === 'fulfilled'
    && uniqueRecords(result.value, index === 0 ? validHolding : validFund, index === 0 ? 'holdingId' : 'fundId') ? result.value : null);
  return {
    status: holdings ? 'ready' : 'error', holdings, funds,
    error: holdings ? null : results[0].reason?.message || 'The holding response could not be verified. Please retry.',
    fundError: funds ? null : results[1].reason?.message || 'Fund choices could not be verified. Existing holdings are preserved.',
  };
}
