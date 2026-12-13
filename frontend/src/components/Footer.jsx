
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'

const Footer = () => {
  return (
    <footer className='border-t border-slate-200 bg-slate-950 text-white'>
      <div className='mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8'>
      <div className='flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-40 text-sm'>

        <div>
          <div className='mb-5 flex flex-col items-start gap-1'>
            <Link to='/' aria-label='RehabSphere home'><img src={assets.logo} className='h-11 w-auto' alt='RehabSphere' /></Link>
            <div>
              <p className='text-[10px] uppercase tracking-[0.18em] text-gray-500'>Maharashtra, India</p>
            </div>
          </div>
          <p className='w-full md:w-2/3 text-slate-400 leading-6'>RehabSphere helps residents find trusted physiotherapists, book home visits and manage their care with confidence.</p>
        </div>

        <div>
          <p className='text-xl font-medium mb-5'>COMPANY</p>
          <ul className='flex flex-col gap-2 text-slate-300'>
            <li><Link to='/'>Home</Link></li>
            <li><Link to='/about'>About us</Link></li>
            <li><Link to='/doctors'>Physiotherapists</Link></li>
            <li><Link to='/privacy'>Privacy policy</Link></li>
          </ul>
        </div>

        <div>
          <p className='text-xl font-medium mb-5'>GET IN TOUCH</p>
          <ul className='flex flex-col gap-2 text-gray-600'>
            <li>+91 96731 11424</li>
          </ul>
        </div>

      </div>

      </div>
      <div className='border-t border-white/10'>
        <p className='py-5 text-center text-sm text-slate-400'>© 2026 RehabSphere — Physiotherapy care across Maharashtra.</p>
      </div>
    </footer>
  )
}

export default Footer
