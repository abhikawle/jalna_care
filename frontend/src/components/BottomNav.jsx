import { CalendarDays, Home, Info, Stethoscope, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useContext } from 'react'
import { AppContext } from '../context/AppContextContext'

const BottomNav = () => {
  const { t } = useTranslation()
  const { token } = useContext(AppContext)
  const patientItems = [
    { to: '/', label: t('home'), icon: Home },
    { to: '/doctors', label: t('doctors'), icon: Stethoscope },
    { to: '/my-appointments', label: t('appointments'), icon: CalendarDays },
    { to: '/my-profile', label: t('profile'), icon: UserRound }
  ]
  const publicItems = [
    { to: '/', label: t('home'), icon: Home },
    { to: '/about', label: 'About', icon: Info },
    { to: '/contact', label: 'Contact', icon: Info },
  ]
  const items = token ? patientItems : publicItems

  return (
    <nav aria-label='Primary navigation' className='fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(27,58,92,0.08)] backdrop-blur md:hidden'>
      <div className={`mx-auto grid max-w-md ${token ? 'grid-cols-4' : 'grid-cols-3'}`}>
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${isActive ? 'text-primary' : 'text-textMuted'}`}>
            {({ isActive }) => <><Icon size={23} strokeWidth={isActive ? 2.5 : 2} aria-hidden='true' /><span>{label}</span></>}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export default BottomNav
