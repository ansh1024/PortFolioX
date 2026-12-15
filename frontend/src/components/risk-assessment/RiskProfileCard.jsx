import { categoryLabel, number, recordDate, validRiskScore } from '../../features/risk-assessment/riskAssessmentModel.js';
import LayoutIcon from '../layout/LayoutIcon.jsx';

export default function RiskProfileCard({ profile, loading, onStart }) {
  const hasScore = profile && validRiskScore(profile.riskScore);
  return <section className="ra-profile-card" aria-label="Current risk profile">
    <header><span className="ra-overline"><LayoutIcon name="risk" size={16} /> PERSONAL RISK PROFILE</span><span className="ra-profile-id">{profile ? `#${profile.riskProfileId}` : 'No profile loaded'}</span></header>
    <div className="ra-gauge" role="img" aria-label={hasScore ? `Returned risk score ${profile.riskScore} out of 100; category ${categoryLabel(profile.riskCategory)}` : 'Risk score unavailable'}>
      <svg viewBox="0 0 240 145" aria-hidden="true"><path className="ra-gauge-track" d="M25 120 A95 95 0 0 1 215 120" pathLength="100" />{hasScore && <path className="ra-gauge-fill" d="M25 120 A95 95 0 0 1 215 120" pathLength="100" strokeDasharray={`${Number(profile.riskScore)} 100`} />}
        <text x="22" y="143">0</text><text x="203" y="143">100</text></svg>
      <div><strong>{hasScore ? number(profile.riskScore) : '—'}</strong><span>{loading ? 'Loading profile…' : profile ? 'Risk score / 100' : 'Your starting point'}</span></div>
    </div>
    <h3>{profile ? categoryLabel(profile.riskCategory) : 'Know your own limits.'}</h3>
    <p>{profile ? 'Category returned by the assessment service. Capacity safeguards can lower a category without changing the numeric score.' : 'A clear view of risk starts with the person behind the investment.'}</p>
    <footer><span>{profile ? recordDate(profile.calculatedAt) : 'No result is estimated'}</span><button className="ipo-button ipo-button--primary" disabled={loading} onClick={onStart}>{profile ? 'Retake assessment' : 'Explore assessment'} <span aria-hidden="true">↗</span></button></footer>
  </section>;
}
