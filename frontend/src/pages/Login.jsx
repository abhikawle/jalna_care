import { useContext, useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from '../context/AppContextContext'
import { assets } from '../assets/assets'

const Login = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { backendUrl, token, setToken, districts, talukas } = useContext(AppContext)
  const [mode, setMode] = useState(location.state?.mode === 'register' ? 'register' : 'login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [district, setDistrict] = useState('')
  const [taluka, setTaluka] = useState('')
  const [loading, setLoading] = useState(false)
  const redirectPath = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/'

  const emailAuth = async (event) => {
    event.preventDefault()
    try {
      setLoading(true)
      const endpoint = mode === 'register' ? '/api/user/register' : '/api/user/login'
      const payload = mode === 'register' ? { name, email, password, phone, district, taluka } : { email, password }
      const { data } = await axios.post(`${backendUrl}${endpoint}`, payload)
      if (!data.success) return toast.error(data.message)
      localStorage.setItem('token', data.token)
      setToken(data.token)
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) navigate(redirectPath, { replace: true })
  }, [token, navigate, redirectPath])

  const title = mode === 'register' ? t('register') : t('login')

  return (
    <main className='grid min-h-[78vh] items-center py-8 lg:grid-cols-[1fr_420px] lg:gap-10'>
      <section className='hidden min-h-[520px] flex-col justify-between rounded-[28px] bg-gradient-to-br from-sky-600 to-indigo-700 p-10 text-white lg:flex'>
        <div>
          <p className='text-sm font-bold uppercase tracking-[0.18em] text-sky-100'>                    RehabSphere</p>
          <h1 className='mt-5 max-w-xl text-5xl font-extrabold leading-tight'>Care that comes to you.</h1>
          <p className='mt-5 max-w-lg text-lg leading-8 text-sky-50'>Securely find and book verified physiotherapists for home visits across Maharashtra.</p>
        </div>
        <div className='grid grid-cols-3 gap-3'>
          {['Verified care','Home visits','Clear booking'].map((item) => <div key={item} className='rounded-2xl border border-white/15 bg-white/10 p-4 text-sm font-bold'>{item}</div>)}
        </div>
      </section>
      <div className='w-full max-w-md justify-self-center rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.12)] sm:p-8'>
        <Link to='/' className='mb-6 inline-flex' aria-label='RehabSphere home'><img src={assets.logo} className='h-11 w-auto' alt='RehabSphere' /></Link>
        <div className='mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800'><ShieldCheck size={30} aria-hidden='true' /></div>
        <h1 className='text-3xl font-bold text-slate-900'>{title}</h1>
        <p className='mt-2 text-sm text-slate-600'>Use your email address and password to continue.</p>

        <form onSubmit={emailAuth} className='mt-7 space-y-4'>
          {mode === 'register' && <label className='block text-sm font-semibold text-slate-700'>{t('fullName')}<input value={name} onChange={(event) => setName(event.target.value)} className='field min-h-12' required /></label>}
          {mode === 'register' && <label className='block text-sm font-semibold text-slate-700'>Phone<input type='tel' autoComplete='tel' value={phone} onChange={(event) => setPhone(event.target.value)} className='field min-h-12' required /></label>}
          {mode === 'register' && <label className='block text-sm font-semibold text-slate-700'>District<select value={district} onChange={(event) => { setDistrict(event.target.value); setTaluka('') }} className='field min-h-12' required><option value=''>Select district</option>{districts.map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</select></label>}
          {mode === 'register' && <label className='block text-sm font-semibold text-slate-700'>Taluka<select value={taluka} onChange={(event) => setTaluka(event.target.value)} className='field min-h-12' disabled={!district} required><option value=''>Select taluka</option>{talukas.filter((item) => districts.find((entry) => entry.name === district)?._id === item.districtId).map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</select></label>}
          <label className='block text-sm font-semibold text-slate-700'>{t('emailAddress')}<input type='email' value={email} onChange={(event) => setEmail(event.target.value)} className='field min-h-12' required /></label>
          <label className='block text-sm font-semibold text-slate-700'>{t('password')}<input type='password' minLength='8' value={password} onChange={(event) => setPassword(event.target.value)} className='field min-h-12' required /></label>
          <button disabled={loading} className='min-h-12 w-full rounded-xl bg-primary font-bold text-white disabled:opacity-60'>{loading ? '...' : mode === 'register' ? t('createAccount') : t('login')}</button>
        </form>

        <div className='mt-8 border-t border-slate-100 pt-5 text-center text-sm text-slate-600'>{mode === 'register' ? <button onClick={() => setMode('login')} className='font-semibold text-emerald-800'>{t('existingPatient')}</button> : <button onClick={() => setMode('register')} className='font-semibold text-emerald-800'>{t('newPatient')}</button>}</div>
      </div>
    </main>
  )
}

export default Login
