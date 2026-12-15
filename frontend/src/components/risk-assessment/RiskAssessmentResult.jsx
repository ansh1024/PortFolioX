import { categoryLabel, number, recordDate, sortProfiles } from '../../features/risk-assessment/riskAssessmentModel.js';

export default function RiskAssessmentResult({ profiles, onInspect }) {
  const records = sortProfiles(profiles);
  return <section className="ra-history"><header><div><span className="ra-overline">YOUR ASSESSMENT RECORD</span><h3>Previous perspectives.</h3></div><span>{profiles ? `${records.length} saved profiles` : 'Not connected'}</span></header>
    {profiles ? records.length ? <ol>{records.map(profile => <li key={profile.riskProfileId}><span className="ra-history-point" aria-hidden="true" /><div><strong>{categoryLabel(profile.riskCategory)}</strong><span>{recordDate(profile.calculatedAt)} · Profile #{profile.riskProfileId}</span></div><span className="ra-history-score">{number(profile.riskScore)}<small>/100</small></span><button className="ipo-button" onClick={() => onInspect(profile)}>Review</button></li>)}</ol> : <p className="ra-empty-copy">No assessment has been saved for your account. A completed assessment will appear here.</p> : <p className="ra-empty-copy">Your saved assessment history will appear after account connection.</p>}
  </section>;
}
