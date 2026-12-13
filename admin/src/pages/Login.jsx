import axios from 'axios'
import { useContext, useState } from 'react'
import { DoctorContext } from '../context/DoctorContextContext'
import { AdminContext } from '../context/AdminContextContext'
import { toast } from 'react-toastify'

const Login = () => {

  const [state, setState] = useState('Admin')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4005'

  const { setDToken } = useContext(DoctorContext)
  const { setAToken } = useContext(AdminContext)

  const onSubmitHandler = async (event) => {
    event.preventDefault();

    try {
      if (state === 'Admin') {
        const { data } = await axios.post(backendUrl + '/api/admin/login', { email, password })
        if (data.success) {
          setAToken(data.token)
          localStorage.setItem('aToken', data.token)
        } else {
          toast.error(data.message || 'Admin login failed')
        }
      } else {
        const { data } = await axios.post(backendUrl + '/api/doctor/login', { email, password })
        if (data.success) {
          setDToken(data.token)
          localStorage.setItem('dToken', data.token)
        } else {
          toast.error(data.message || 'Physiotherapist login failed')
        }
      }
    } catch (error) {
      console.error('Login request failed:', error)
      toast.error(error.response?.data?.message || 'Network error. Please check the backend server and try again.')
    }
  }

  return (
    <main className='grid min-h-screen bg-[#f5f7fa] lg:grid-cols-[1.05fr_0.95fr]'>
      <section className='hidden bg-[#28328C] p-12 text-white lg:flex lg:flex-col lg:justify-between'>
        <div>
          <p className='text-sm font-bold uppercase tracking-[0.18em] text-sky-200'>          RehabSphere</p>
          <h1 className='mt-5 max-w-xl text-5xl font-extrabold leading-tight'>Healthcare operations, organized.</h1>
          <p className='mt-5 max-w-lg text-lg leading-8 text-indigo-100'>Secure administration for appointments, professional verification, patients and home physiotherapy operations.</p>
        </div>
        <div className='rounded-2xl border border-white/10 bg-white/5 p-5'>
          <p className='text-sm font-semibold'>Protected healthcare workspace</p>
          <p className='mt-1 text-sm text-indigo-100'>Role-based access and audited administrative actions.</p>
        </div>
      </section>
      <section className='flex items-center justify-center px-5 py-10'>
        <form onSubmit={onSubmitHandler} className='w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.12)] sm:p-8'>
          <p className='text-xs font-bold uppercase tracking-[0.18em] text-sky-600'>RehabSphere</p>
          <h2 className='mt-2 text-3xl font-extrabold text-slate-900'>{state === 'Admin' ? 'Admin login' : 'Physiotherapist login'}</h2>
          <p className='mt-2 text-sm text-slate-500'>Sign in to access your secure workspace.</p>
          <div className='mt-7 space-y-4'>
            <label className='block text-sm font-bold text-slate-700'>Email<input onChange={(e) => setEmail(e.target.value)} value={email} className='mt-1 min-h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100' type='email' required /></label>
            <label className='block text-sm font-bold text-slate-700'>Password<input onChange={(e) => setPassword(e.target.value)} value={password} className='mt-1 min-h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100' type='password' required /></label>
          </div>
          <button type='submit' className='mt-6 min-h-12 w-full rounded-xl bg-[#28328C] text-sm font-bold text-white shadow-sm hover:bg-[#1f2670]'>Sign in</button>
          <p className='mt-5 text-center text-sm text-slate-600'>
            {state === 'Admin'
              ? <>Physiotherapist login? <button type='button' onClick={() => setState('Doctor')} className='font-bold text-sky-700'>Switch role</button></>
              : <>Admin login? <button type='button' onClick={() => setState('Admin')} className='font-bold text-sky-700'>Switch role</button></>}
          </p>
        </form>
      </section>
    </main>
  )
}

export default Login