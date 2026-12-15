import { Link, NavLink } from 'react-router-dom';
import { dashboardSections, sectionUrl } from '../../app/dashboardSections.js';
import LayoutIcon from './LayoutIcon.jsx';

export default function Sidebar({ onNavigate, onClose }) {
  return <div className="dash-sidebar">
    <div className="dash-sidebar__brand-row">
      <Link to="/" className="brand dash-brand" aria-label="PortFolioX home" onClick={onNavigate}>
        <span className="brand__mark" aria-hidden="true"><i /><i /><i /></span>
        <span>PortFolio<span className="brand__x">X</span></span>
      </Link>
      {onClose && <button className="dash-icon-button dash-drawer-close" onClick={onClose} aria-label="Close navigation"><LayoutIcon name="close" /></button>}
    </div>
    <p className="dash-nav-caption">YOUR WORKSPACE</p>
    <nav aria-label="Application navigation" className="dash-nav">
      {dashboardSections.filter(section => section.showInNavigation !== false).map(section => <NavLink key={section.label} to={sectionUrl(section)} end onClick={onNavigate} className={({ isActive }) => `dash-nav-link${isActive ? ' dash-nav-link--active' : ''}`}>
        <LayoutIcon name={section.icon} /><span>{section.label}</span><span className="dash-active-dot" aria-hidden="true" />
      </NavLink>)}
    </nav>
    <div className="dash-sidebar__footer">
      <div className="dash-sidebar__note"><LayoutIcon name="spark" size={24} /><p>A little context.<br /><span>A clearer perspective.</span></p></div>
    </div>
  </div>;
}
