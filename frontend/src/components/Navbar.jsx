import { useContext, useState } from 'react'
import { ChevronDown, Menu, Search, UserRound, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContextContext'
import LanguageSwitcher from './LanguageSwitcher'
import { assets } from '../assets/assets'

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Find Physiotherapists', to: '/doctors' },
  { label: 'Home Visit', to: '/home-visit' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

const Navbar = () => {
  const navigate = useNavigate()
  const [showMenu, setShowMenu] = useState(false)
  const { token, setToken, userData } = useContext(AppContext)
  const desktopNavItems = token ? navItems : navItems
  const mobileNavItems = token ? navItems : navItems.filter(({ to }) => to !== '/doctors')

  const logout = () => {
    localStorage.removeItem('token')
    setToken('')
    navigate('/login')
  }

  const searchDoctors = (event) => {
    event.preventDefault()
    const query = new FormData(event.currentTarget).get('query')?.toString().trim()
    navigate(query ? `/doctors?query=${encodeURIComponent(query)}` : '/doctors')
  }

  const linkClass = ({ isActive }) => `whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 ${isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50 hover:text-sky-700'}`

  return (
    <header className='sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-4 shadow-[0_6px_24px_rgba(15,23,42,0.06)] backdrop-blur-md'>
      <div className='flex min-h-[68px] items-center gap-3 py-2'>
        <Link to='/' className='flex shrink-0 items-center' aria-label='        RehabSphere home'>
          <img src={assets.logo} className='h-9 w-auto sm:h-11' alt='' />
        </Link>

        {token && <nav className='hidden items-center gap-1 rounded-2xl border border-white/80 bg-white/45 p-1 shadow-sm lg:flex' aria-label='Main navigation'>
          {desktopNavItems.map(({ label, to }) => <NavLink key={to} to={to} end={to === '/'} className={linkClass}>{label}</NavLink>)}
        </nav>}

        {token && <form onSubmit={searchDoctors} role='search' className='hidden min-w-40 max-w-xs flex-1 items-center gap-2 rounded-xl border border-border bg-white/80 px-3 py-2 xl:flex'>
          <Search size={17} className='shrink-0 text-slate-400' aria-hidden='true' />
          <input name='query' aria-label='Search physiotherapists' placeholder='Search physiotherapists' className='w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400' />
        </form>}

        <div className='ml-auto flex items-center gap-2 sm:gap-3'>
          <LanguageSwitcher />
          {token && userData ? (
            <details className='group relative'>
              <summary className='flex cursor-pointer list-none items-center gap-2 rounded-xl border border-border bg-white/60 p-1.5 pr-2.5 transition hover:bg-white'>
                {userData.image ? <img className='h-8 w-8 rounded-lg object-cover' src={userData.image} alt='' /> : <span className='flex h-8 w-8 items-center justify-center rounded-lg bg-primary/5 text-primary'><UserRound size={17} /></span>}
                <span className='hidden max-w-28 truncate text-sm font-medium text-slate-700 xl:block'>{userData.name}</span>
                <ChevronDown size={15} className='text-slate-500 transition group-open:rotate-180' aria-hidden='true' />
              </summary>
              <div className='absolute right-0 top-full mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-900/10'>
                <button onClick={() => navigate('/my-profile')} className='w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50'>My profile</button>
                <button onClick={() => navigate('/my-appointments')} className='w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50'>My appointments</button>
                <button onClick={logout} className='w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50'>Sign out</button>
              </div>
            </details>
          ) : !token && <NavLink to='/login' className='whitespace-nowrap px-1 py-2 text-sm font-semibold text-primary transition hover:text-accent'>Sign in</NavLink>}
        </div>

        {token && <button type='button' onClick={() => setShowMenu(true)} className='flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white/55 text-primary shadow-sm lg:hidden' aria-label='Open navigation menu' aria-expanded={showMenu} aria-controls='mobile-navigation-drawer'>
          <Menu size={20} aria-hidden='true' />
        </button>}
      </div>

      {token && <form onSubmit={searchDoctors} role='search' className='mb-3 flex items-center gap-2 rounded-xl border border-border bg-white/80 px-3 py-2.5 xl:hidden'>
        <Search size={17} className='shrink-0 text-slate-400' aria-hidden='true' />
        <input name='query' aria-label='Search physiotherapists' placeholder='Search physiotherapists' className='w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400' />
      </form>}

      {token && showMenu && <div className='fixed inset-0 z-50 bg-slate-950/30 lg:hidden' onClick={() => setShowMenu(false)}>
        <div id='mobile-navigation-drawer' role='dialog' aria-modal='true' aria-label='Navigation menu' className='h-full w-[min(18rem,85vw)] overflow-y-auto border-r border-border bg-background p-5 shadow-2xl' onClick={(event) => event.stopPropagation()}>
          <div className='flex items-center justify-between border-b border-border pb-4'>
            <Link to='/' onClick={() => setShowMenu(false)} aria-label='RehabSphere home'><img src={assets.logo} className='h-9 w-auto' alt='RehabSphere' /></Link>
            <button type='button' onClick={() => setShowMenu(false)} className='flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white text-textPrimary' aria-label='Close navigation menu'><X size={20} aria-hidden='true' /></button>
          </div>
          <nav className='mt-5 flex flex-col' aria-label='Mobile navigation'>
            <p className='mb-2 px-2 text-[11px] font-bold uppercase text-textMuted'>{token ? 'Patient workspace' : 'RehabSphere'}</p>
            {mobileNavItems.map(({ label, to }) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setShowMenu(false)} className={({ isActive }) => `border-b border-border px-2 py-4 text-base font-semibold ${isActive ? 'text-primary' : 'text-textPrimary'}`}>{label}</NavLink>)}
            {token && userData ? <>
              <NavLink to='/my-profile' onClick={() => setShowMenu(false)} className='px-2 py-4 text-slate-700'>My profile</NavLink>
              <NavLink to='/my-appointments' onClick={() => setShowMenu(false)} className='px-2 py-4 text-slate-700'>My appointments</NavLink>
              <button onClick={() => { setShowMenu(false); logout() }} className='px-2 py-4 text-left text-slate-700'>Sign out</button>
            </> : null}
            <div className='mt-5'><LanguageSwitcher /></div>
          </nav>
        </div>
      </div>}
    </header>
  )
}

export default Navbar
