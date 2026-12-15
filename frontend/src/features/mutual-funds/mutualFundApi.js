import { validFund } from './mutualFundModel.js';
import { validHolding } from '../sip-holdings/sipHoldingModel.js';
import { uniqueRecords } from '../../api/recordValidation.js';
import { requestJson, ApiError } from '../../api/client.js';
export function createMutualFundApi(options={}) {
 const request=options.request||((path,init)=>requestJson(path,{...options,...init}));
 const path=id=>`/mutual-funds/${encodeURIComponent(id)}`;
 return {list:signal=>request('/mutual-funds',{signal}), get:(id,signal)=>request(path(id),{signal}),create:body=>request('/mutual-funds',{method:'POST',body}),update:(id,body)=>request(path(id),{method:'PUT',body}),remove:id=>request(path(id),{method:'DELETE'})};
}
export async function loadFunds(api,signal) {
 if(!api)return {status:'blocked',funds:null};
 try {const funds=await api.list(signal);if(!uniqueRecords(funds, validFund, 'fundId'))throw new ApiError('Unexpected fund response.');return {status:'ready',funds};}
 catch(error){if(error.name==='AbortError')throw error;return {status:error.status===401?'blocked':'error',funds:null,error:error.message||'Could not load funds.'};}
}

// SIP adapter is supplied separately; neither module's endpoint or hook is duplicated.
export async function loadFundWorkspace(api, sipApi, signal) {
  if (!api) return { status: 'blocked', funds: null, sips: null, sipStatus: 'unconnected' };
  const [catalogue, holdings] = await Promise.allSettled([
    loadFunds(api, signal), sipApi ? sipApi.list(signal) : Promise.resolve(null),
  ]);
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  for (const result of [catalogue, holdings]) {
    if (result.status === 'rejected' && result.reason?.name === 'AbortError') throw result.reason;
  }
  if ((catalogue.status === 'fulfilled' && catalogue.value.status === 'blocked')
    || (holdings.status === 'rejected' && holdings.reason?.status === 401)) {
    return { status: 'blocked', funds: null, sips: null, sipStatus: 'unconnected' };
  }
  const state = catalogue.status === 'fulfilled' ? catalogue.value : { status: 'error', funds: null, error: 'Could not load the catalogue.' };
  const sips = holdings.status === 'fulfilled' && uniqueRecords(holdings.value, validHolding, 'holdingId') ? holdings.value : null;
  return { ...state, sips, sipStatus: !sipApi ? 'unconnected' : sips ? 'ready' : 'error',
    fetchedAt: state.status === 'ready' ? new Date().toISOString() : null };
}
