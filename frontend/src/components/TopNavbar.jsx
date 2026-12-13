import { useContext, useState } from 'react'
import { Bell, CalendarPlus, ChevronDown, Menu, Search, UserRound, UserRoundPlus } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import { AppContext } from '../context/AppContextContext'
import LanguageSwitcher from './LanguageSwitcher'
import { assets } from '../assets/assets'

const pageTitles = [
  [/^\/$/, 'Dashboard'],
  [/^\/dashboard$/, 'Dashboard'],
  [/^\/doctors/, 'Find Physiotherapists'],
  [/^\/nearby/, 'Nearby Physiotherapists'],
  [/^\/book-appointment/, 'Book Appointment'],
  [/^\/appointment\//, 'Physiotherapist Profile'],
  [/^\/my-appointments$/, 'My Appointments'],
  [/^\/my-history$/, 'Appointment History'],
  [/^\/home-visit$/, 'Home Visit'],
  [/^\/my-profile$/, 'My Profile'],
  [/^\/notifications$/, 'Notifications'],
  [/^\/settings$/, 'Settings'],
  [/^\/about$/, 'About'],
  [/^\/contact$/, 'Help & Support'],
]

const TopNavbar = ({ onOpenSidebar }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [profileOpen, setProfileOpen] = useState(false)
  const { setToken, userData } = useContext(AppContext)
  const title = pageTitles.find(([pattern]) => pattern.test(location.pathname))?.[1] || 'Patient workspace'
  const showSearch = !['/doctors', '/nearby', '/home-visit', '/book-appointment'].includes(location.pathname) && !location.pathname.startsWith('/appointment/')

  const logout = () => {
    localStorage.removeItem('token')
    setToken('')
    navigate('/login', { replace: true })
  }

  const searchDoctors = (event) => {
    event.preventDefault()
    const query = new FormData(event.currentTarget).get('query')?.toString().trim()
    navigate(query ? `/doctors?query=${encodeURIComponent(query)}` : '/doctors')
  }

  return (
    <header className='sticky top-0 z-30 border-b border-[#e0e6e8] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]'>
      <div className='flex min-h-[4.5rem] flex-wrap items-center gap-3 px-3 py-2 sm:flex-nowrap sm:px-5 sm:py-0'>
        <Link to='/' aria-label='        RehabSphere dashboard' className='flex h-10 w-24 shrink-0 items-center justify-center sm:h-[4.5rem] sm:w-16 lg:w-60 lg:justify-start lg:border-r lg:border-[#edf0f2] lg:pl-5'>
          <img src={assets.logo} alt='RehabSphere' className='max-h-10 w-auto max-w-[112px] object-contain' />
        </Link>
        <button type='button' onClick={onOpenSidebar} className='flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dcecef] bg-[#f1f8f8] text-primary hover:bg-[#e4f2f3] lg:hidden' aria-label='Open navigation'><Menu size={19} /></button>
        <form onSubmit={searchDoctors} role='search' className={`${showSearch ? 'flex' : 'hidden'} order-2 basis-[calc(100%-9rem)] min-w-0 flex-1 items-center gap-2 rounded-full border border-[#d9e1e4] bg-white px-3 py-2 sm:order-none sm:basis-auto sm:max-w-sm`}>
          <input name='query' aria-label='Search physiotherapists' placeholder='Search physiotherapists…' className='w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500' />
          <button type='submit' aria-label='Search' className='flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100'><Search size={16} /></button>
        </form>
        <div className='ml-auto flex shrink-0 items-center gap-2 sm:gap-3'>
          <Link to='/doctors' aria-label='Find physiotherapists' title='Find physiotherapists' className='hidden h-9 w-9 items-center justify-center rounded-full bg-[#eaf5f6] text-primary hover:bg-[#dceff0] sm:flex'><UserRoundPlus size={17} aria-hidden='true' /></Link>
          <Link to='/book-appointment' aria-label='Book appointment' title='Book appointment' className='hidden h-9 w-9 items-center justify-center rounded-full bg-[#eaf5f6] text-primary hover:bg-[#dceff0] sm:flex'><CalendarPlus size={17} aria-hidden='true' /></Link>
          <div className='hidden sm:block'><LanguageSwitcher /></div>
          <Link to='/notifications' aria-label='Notifications' className={`relative flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf5f6] text-primary hover:bg-[#dceff0] ${location.pathname === '/notifications' ? 'ring-1 ring-[#7dcbd0]' : ''}`}><Bell size={17} aria-hidden='true' /></Link>
          <div className='relative'>
            <button type='button' onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} className='flex items-center gap-2 rounded-full border border-[#e2e7e9] bg-white p-1 pr-2.5 hover:bg-[#f8fafb]'>
              {userData?.image ? <img className='h-8 w-8 rounded-full object-cover' src={userData.image} alt='' /> : <span className='flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf5f6] text-primary'><UserRound size={16} /></span>}
              <span className='hidden max-w-32 truncate text-xs font-semibold text-slate-700 md:block'>{userData?.name || 'Patient'}</span>
              <ChevronDown size={14} className='hidden text-slate-500 sm:block' aria-hidden='true' />
            </button>
            {profileOpen && <div className='absolute right-0 top-full mt-2 w-52 rounded-lg border border-slate-200 bg-white p-2 shadow-xl'>
              <Link onClick={() => setProfileOpen(false)} to='/my-profile' className='block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50'>My profile</Link>
              <Link onClick={() => setProfileOpen(false)} to='/settings' className='block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50'>Settings</Link>
              <button type='button' onClick={logout} className='w-full rounded-lg px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50'>Log out</button>
            </div>}
          </div>
        </div>
        <div className='order-3 sm:hidden'><LanguageSwitcher languages={['en', 'mr']} /></div>
      </div>
      <h1 className='sr-only'>{title}</h1>
    </header>
  )
}

TopNavbar.propTypes = {
  onOpenSidebar: PropTypes.func.isRequired,
}

export default TopNavbar
