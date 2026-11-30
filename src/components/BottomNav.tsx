import { NavLink } from 'react-router-dom'
import { IconHome, IconCluster, IconReceipt, IconUser } from './Icons'
import './BottomNav.css'

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      <NavLink to="/" end className={({ isActive }) => `bnav-item ${isActive ? 'active' : ''}`}>
        <IconHome size={22} />
        <span className="bnav-hi">घर</span>
        <span className="bnav-en">Home</span>
      </NavLink>

      <NavLink to="/clusters" className={({ isActive }) => `bnav-item ${isActive ? 'active' : ''}`}>
        <IconCluster size={22} />
        <span className="bnav-hi">झुंड</span>
        <span className="bnav-en">Clusters</span>
      </NavLink>

      <div className="bnav-mic-spacer" aria-hidden="true" />

      <NavLink to="/deals" className={({ isActive }) => `bnav-item ${isActive ? 'active' : ''}`}>
        <IconReceipt size={22} />
        <span className="bnav-hi">सौदा</span>
        <span className="bnav-en">Deals</span>
      </NavLink>

      <NavLink to="/me" className={({ isActive }) => `bnav-item ${isActive ? 'active' : ''}`}>
        <IconUser size={22} />
        <span className="bnav-hi">मेरा</span>
        <span className="bnav-en">Me</span>
      </NavLink>
    </nav>
  )
}
