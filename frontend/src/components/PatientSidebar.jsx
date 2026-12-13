import { useContext, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import {
  CalendarCheck2, CalendarClock, ChevronLeft, ChevronRight, CircleHelp, Clock3,
  House, LayoutDashboard, LogOut, MapPin, Search, Settings, Stethoscope,
  UserRound, X, Bell, ShieldAlert, MapPinHouse, LifeBuoy, ClipboardPlus, Hospital
} from 'lucide-react'
import { AppContext } from '../context/AppContextContext'

const primaryLinks = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Find Physiotherapists', to: '/doctors', icon: Stethoscope },
  { label: 'Nearby Physiotherapists', to: '/nearby', icon: MapPin },
  { label: 'Book Appointment', to: '/book-appointment', icon: CalendarCheck2 },
  { label: 'My Appointments', to: '/my-appointments', icon: CalendarClock },
  { label: 'Appointment History', to: '/my-history', icon: Clock3 },
  { label: 'Home Visit', to: '/home-visit', icon: House },
  { label: 'My Profile', to: '/my-profile', icon: UserRound },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Safety Report', to: '/safety-report', icon: ShieldAlert },
  { label: 'Addresses & Family', to: '/patient-data', icon: MapPinHouse },
  { label: 'Support', to: '/support', icon: LifeBuoy },
  { label: 'Care Plans', to: '/care-plan', icon: ClipboardPlus },
  { label: 'Other Services', to: '/healthcare-services', icon: Hospital },
  { label: 'Settings', to: '/settings', icon: Settings },
]

const PatientSidebar = ({ isOpen, isCollapsed, onClose, onToggleCollapsed }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { userData, setToken } = useContext(AppContext)
  const [menuSearch, setMenuSearch] = useState('')
  const visibleLinks = primaryLinks.filter(({ label }) => label.toLowerCase().includes(menuSearch.trim().toLowerCase()))

  const logout = () => {
    localStorage.removeItem('token')
    setToken('')
    navigate('/login', { replace: true })
  }

  const activeFor = (to, end) => {
    if (to === '/doctors') return location.pathname === '/doctors' || /^\/doctors\/[^/]+$/.test(location.pathname)
    if (to === '/my-appointments') return location.pathname === '/my-appointments'
    return end ? location.pathname === to : location.pathname === to || location.pathname.startsWith(`${to}/`)
  }

  const supportClass = `flex min-h-10 items-center gap-3 border-l-[3px] border-transparent px-3 text-left text-[13px] font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white ${isCollapsed ? 'lg:justify-center lg:px-0' : 'rounded-r-md'}`

  return (
    <aside className={`fixed bottom-0 left-0 top-[4.5rem] z-50 flex w-60 flex-col bg-[#0e6670] text-white shadow-[4px_0_14px_rgba(15,23,42,0.08)] transition-[transform,width] duration-200 ${isOpen ? 'visible translate-x-0' : '-translate-x-full invisible lg:visible lg:translate-x-0'} ${isCollapsed ? 'lg:w-[5.5rem]' : 'lg:w-60'}`} aria-label='Patient navigation'>
      <div className='flex items-center gap-2 px-3 pb-3 pt-4'>
        <label className={`flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-white/20 bg-[#075862] px-3 ${isCollapsed ? 'lg:hidden' : ''}`}>
          <Search size={15} className='shrink-0 text-white/75' aria-hidden='true' />
          <input value={menuSearch} onChange={(event) => setMenuSearch(event.target.value)} aria-label='Search patient menu' placeholder='Search menu…' className='min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-white/65' />
        </label>
        <button type='button' onClick={onToggleCollapsed} className='hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10 lg:flex' aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}</button>
        <button type='button' onClick={onClose} aria-label='Close navigation' className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 lg:hidden'><X size={19} /></button>
      </div>
      {!isCollapsed && <button type='button' onClick={() => { navigate('/my-profile'); onClose() }} className='mx-3 mb-3 flex items-center gap-3 rounded-md border border-white/10 bg-white/5 p-2.5 text-left hover:bg-white/10'>
        {userData?.image ? <img src={userData.image} alt='' className='h-9 w-9 shrink-0 rounded-full object-cover' /> : <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white'><UserRound size={18} /></span>}
        <span className='min-w-0'><span className='block truncate text-sm font-semibold text-white'>{userData?.name || 'Patient account'}</span><span className='block truncate text-xs text-white/70'>{userData?.district || 'Patient'}</span></span>
      </button>}
      <nav className='flex-1 space-y-1 overflow-y-auto px-2 pb-3' aria-label='Patient workspace'>
        {!isCollapsed && <p className='px-3 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/55'>Patient workspace</p>}
        {visibleLinks.map(({ label, to, icon: Icon, end }) => <NavLink key={to} to={to} end={end} title={isCollapsed ? label : undefined} onClick={onClose} className={`group flex min-h-10 items-center gap-3 border-l-[3px] px-3 text-[13px] font-semibold transition-colors ${activeFor(to, end) ? 'border-[#67d5db] bg-white/15 text-white' : 'border-transparent text-white/85 hover:bg-white/10 hover:text-white'} ${isCollapsed ? 'lg:justify-center lg:px-0' : 'rounded-r-md'}`}>
          <Icon size={18} strokeWidth={2} aria-hidden='true' />
          {!isCollapsed && <><span className='min-w-0 flex-1 truncate'>{label}</span><ChevronRight size={15} className='shrink-0 text-white/55' aria-hidden='true' /></>}
        </NavLink>)}
        {visibleLinks.length === 0 && !isCollapsed && <p className='px-3 py-3 text-xs text-white/70'>No matching patient pages.</p>}
      </nav>
      <div className='space-y-1 border-t border-white/15 px-2 py-3'>
        <NavLink to='/contact' onClick={onClose} title={isCollapsed ? 'Help & Support' : undefined} className={supportClass}><CircleHelp size={18} /><span className={isCollapsed ? 'lg:hidden' : ''}>Help &amp; Support</span></NavLink>
        <button type='button' onClick={logout} title={isCollapsed ? 'Log out' : undefined} className={`w-full ${supportClass}`}><LogOut size={18} /><span className={isCollapsed ? 'lg:hidden' : ''}>Log out</span></button>
      </div>
    </aside>
  )
}

PatientSidebar.propTypes = {
  isOpen: PropTypes.bool,
  isCollapsed: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  onToggleCollapsed: PropTypes.func.isRequired,
}

export default PatientSidebar
