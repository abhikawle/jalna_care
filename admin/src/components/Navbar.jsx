import { useContext } from 'react'
import { DoctorContext } from '../context/DoctorContextContext'
import { AdminContext } from '../context/AdminContextContext'
import { useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'

const Navbar = () => {

  const { dToken, setDToken } = useContext(DoctorContext)
  const { aToken, setAToken } = useContext(AdminContext)

  const navigate = useNavigate()

  const logout = () => {
    navigate('/')
    dToken && setDToken('')
    dToken && localStorage.removeItem('dToken')
    aToken && setAToken('')
    aToken && localStorage.removeItem('aToken')
  }

  return (
    <div className='sticky top-0 z-40 flex justify-between items-center px-4 sm:px-7 py-3 border-b border-slate-200 bg-white/95 backdrop-blur'>
      <div className='flex items-center gap-3 text-xs'>
        <button type='button' onClick={() => navigate('/')} className='flex items-center' aria-label='RehabSphere home'>
          <img src={assets.admin_logo} alt='RehabSphere' className='h-10 w-auto' />
        </button>
        <p className='border border-sky-100 bg-sky-50 px-2.5 py-1 rounded-full text-sky-700 font-bold'>{aToken ? 'Admin' : 'Physiotherapist'}</p>
      </div>
      <button onClick={() => logout()} className='rounded-xl bg-[#28328C] text-white text-sm px-5 sm:px-7 py-2.5 font-bold shadow-sm hover:bg-[#1f2670]'>Logout</button>
    </div>
  )
}

export default Navbar