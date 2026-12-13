import { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Activity, ArrowRight, CalendarCheck2, CheckCircle2, MapPin, Search, ShieldCheck, Stethoscope } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from '../context/AppContextContext'
import isInvalidSessionError from '../utils/authErrors'
import PageHeader from '../components/PageHeader'
import LoadingState from '../components/LoadingState'
import parseAppointmentDate from '../utils/appointmentDates'

const Home = () => {
  const navigate = useNavigate()
  const { token, userData, districts, talukas, backendUrl, clearInvalidToken } = useContext(AppContext)
  const [appointments, setAppointments] = useState([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(false)
  const [district, setDistrict] = useState(userData?.district || '')
  const [taluka, setTaluka] = useState(userData?.taluka || '')
  const [nearbyLoading, setNearbyLoading] = useState(false)
  const [nearbyDoctors, setNearbyDoctors] = useState([])
  const [nearbyMessage, setNearbyMessage] = useState('')

  useEffect(() => {
    setDistrict(userData?.district || '')
    setTaluka(userData?.taluka || '')
  }, [userData?.district, userData?.taluka])

  const loadAppointments = useCallback(async () => {
    if (!token) return
    setAppointmentsLoading(true)
    try {
      const { data } = await axios.get(`${backendUrl}/api/user/appointments`, { headers: { token } })
      if (!data.success) throw new Error(data.message || 'Unable to load appointments.')
      setAppointments(data.appointments || [])
    } catch (error) {
      if (isInvalidSessionError(error)) {
        clearInvalidToken()
        return
      }
      toast.error(error.response?.data?.message || error.message || 'Unable to load appointments.')
    } finally {
      setAppointmentsLoading(false)
    }
  }, [backendUrl, clearInvalidToken, token])

  useEffect(() => {
    if (token) loadAppointments()
  }, [loadAppointments, token])

  const today = useMemo(() => {
    const value = new Date()
    value.setHours(0, 0, 0, 0)
    return value
  }, [])

  const upcomingAppointments = appointments
    .filter((item) => {
      const date = parseAppointmentDate(item.slotDate)
      return !item.cancelled && !item.isCompleted && date && date >= today
    })
    .sort((a, b) => parseAppointmentDate(a.slotDate) - parseAppointmentDate(b.slotDate))

  const findNearMe = () => {
    if (!navigator.geolocation) {
      setNearbyMessage('Live location is not supported in this browser.')
      return
    }
    setNearbyLoading(true)
    setNearbyMessage('Requesting your location...')
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const { data } = await axios.post(`${backendUrl}/api/doctor/search`, {
          latitude: coords.latitude,
          longitude: coords.longitude,
          sortBy: 'distance',
          page: 1,
          limit: 100
        }, { headers: token ? { token } : {} })
        setNearbyDoctors(data.providers || [])
        setNearbyMessage(data.providers?.length
          ? `Found ${data.providers.length} verified physiotherapist${data.providers.length === 1 ? '' : 's'} within 15 km.`
          : 'No verified physiotherapists were found within 15 km.')
      } catch (error) {
        setNearbyMessage(error.response?.data?.message || 'Unable to search nearby providers.')
      } finally {
        setNearbyLoading(false)
      }
    }, (error) => {
      setNearbyLoading(false)
      setNearbyMessage(error.code === error.PERMISSION_DENIED
        ? 'Location permission was denied. Choose a district and taluka instead.'
        : 'Live location is unavailable. Choose a district and taluka instead.')
    }, { enableHighAccuracy: false, maximumAge: 300000, timeout: 20000 })
  }

  if (!token) {
    return (
      <main className='overflow-hidden bg-[#f5f9fc]'>
        <section className='relative'>
          <div className='absolute inset-x-0 top-0 h-[540px] bg-gradient-to-br from-sky-600 via-sky-500 to-indigo-700' />
          <div className='relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8'>
            <div className='grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]'>
              <div className='max-w-2xl text-white'>
                <div className='mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur'>
                  <ShieldCheck size={17} /> Verified physiotherapy care
                </div>
                <h1 className='text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl'>
                  Physiotherapy care, delivered to your home
                </h1>
                <p className='mt-5 max-w-xl text-lg leading-8 text-sky-50'>
                  Find verified physiotherapists, check real availability and book a convenient home visit across Maharashtra.
                </p>
                <div className='mt-8 flex flex-wrap gap-3'>
                  <Link to='/login' state={{ mode: 'register' }} className='health-button-primary min-h-14 bg-white px-6 text-sky-700 hover:bg-sky-50'>
                    Book physiotherapist at home <ArrowRight size={18} />
                  </Link>
                  <Link to='/login' className='health-button-secondary min-h-14 border-white/30 bg-white/10 px-6 text-white hover:bg-white/20'>
                    Sign in
                  </Link>
                </div>
              </div>

              <div className='rounded-[28px] border border-white/30 bg-white p-4 shadow-[0_30px_70px_rgba(15,23,42,0.22)] sm:p-6'>
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-xs font-bold uppercase tracking-[0.18em] text-sky-600'>Find care</p>
                    <h2 className='mt-1 text-xl font-bold text-slate-900'>Where do you need care?</h2>
                  </div>
                  <span className='flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600'><MapPin size={23} /></span>
                </div>
                <div className='mt-5 space-y-3'>
                  <button type='button' onClick={findNearMe} className='flex min-h-14 w-full items-center gap-3 rounded-2xl border border-slate-200 px-4 text-left hover:border-sky-300 hover:bg-sky-50'>
                    <MapPin className='text-sky-600' size={20} />
                    <span><span className='block text-sm font-bold text-slate-900'>Use my current location</span><span className='block text-xs text-slate-500'>Find providers within 15 km</span></span>
                  </button>
                  <Link to='/doctors' className='flex min-h-14 w-full items-center gap-3 rounded-2xl border border-slate-200 px-4 text-left hover:border-sky-300 hover:bg-sky-50'>
                    <Search className='text-sky-600' size={20} />
                    <span><span className='block text-sm font-bold text-slate-900'>Choose location manually</span><span className='block text-xs text-slate-500'>District and taluka search</span></span>
                  </Link>
                  {nearbyMessage && <p role='status' className='rounded-xl bg-sky-50 px-4 py-3 text-sm text-slate-700'>{nearbyMessage}</p>}
                </div>
                {nearbyLoading && <div className='mt-3'><LoadingState label='Searching nearby physiotherapists' /></div>}
                {!nearbyLoading && nearbyDoctors.length > 0 && (
                  <Link to='/nearby' className='mt-4 block rounded-xl bg-sky-50 px-4 py-3 text-sm font-bold text-sky-700'>
                    View {nearbyDoctors.length} nearby providers
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className='health-section py-16'>
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            {[
              ['Verified professionals', 'Approved physiotherapists only', ShieldCheck],
              ['Home visit booking', 'Choose date and time', CalendarCheck2],
              ['Transparent pricing', 'Review charges before booking', CheckCircle2],
              ['Recovery support', 'Track your appointment progress', Activity]
            ].map(([title, text, Icon]) => (
              <article key={title} className='health-card p-5'>
                <span className='flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600'><Icon size={21} /></span>
                <h2 className='mt-4 text-base font-bold text-slate-900'>{title}</h2>
                <p className='mt-1 text-sm leading-6 text-slate-600'>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className='health-section pb-16'>
          <div className='mb-7 flex items-end justify-between gap-4'>
            <div>
              <p className='text-xs font-bold uppercase tracking-[0.18em] text-sky-600'>Care categories</p>
              <h2 className='mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl'>Physiotherapy for every recovery need</h2>
            </div>
          </div>
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {['Orthopedic', 'Sports injury', 'Neurological', 'Pediatric', 'Geriatric', 'Post-operative', 'Back and neck', 'Women’s health'].map((item) => (
              <Link key={item} to='/doctors' className='group flex min-h-24 items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-sky-200 hover:shadow-md'>
                <span className='font-bold text-slate-800'>{item}</span>
                <ArrowRight size={18} className='text-sky-500 transition group-hover:translate-x-1' />
              </Link>
            ))}
          </div>
        </section>

        <section className='bg-slate-900 py-16 text-white'>
          <div className='health-section grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center'>
            <div>
              <p className='text-xs font-bold uppercase tracking-[0.18em] text-sky-300'>How it works</p>
              <h2 className='mt-2 text-3xl font-extrabold'>A simpler home physiotherapy booking</h2>
            </div>
            <div className='grid gap-3 sm:grid-cols-3'>
              {[
                ['1', 'Choose a professional'],
                ['2', 'Select slot and address'],
                ['3', 'Confirm and prepare']
              ].map(([number, text]) => (
                <div key={number} className='rounded-2xl border border-white/10 bg-white/5 p-5'>
                  <span className='flex h-9 w-9 items-center justify-center rounded-full bg-sky-500 font-bold'>{number}</span>
                  <p className='mt-3 text-sm font-semibold'>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    )
  }

  return (
    <div className='space-y-6'>
      <PageHeader title={`Welcome back${userData?.name ? `, ${userData.name}` : ''}`} description='Your home physiotherapy care at a glance.' />
      <section className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'>
        <article className='health-card p-5'><p className='text-xs font-bold uppercase tracking-wide text-slate-500'>Upcoming</p><p className='mt-2 text-3xl font-extrabold text-slate-900'>{appointmentsLoading ? '…' : upcomingAppointments.length}</p></article>
        <article className='health-card p-5'><p className='text-xs font-bold uppercase tracking-wide text-slate-500'>Completed</p><p className='mt-2 text-3xl font-extrabold text-slate-900'>{appointmentsLoading ? '…' : appointments.filter((item) => item.isCompleted).length}</p></article>
        <article className='health-card p-5'><p className='text-xs font-bold uppercase tracking-wide text-slate-500'>Nearby care</p><button type='button' onClick={() => navigate('/nearby')} className='mt-2 text-left text-sm font-bold text-sky-700'>Find providers</button></article>
        <article className='health-card p-5'><p className='text-xs font-bold uppercase tracking-wide text-slate-500'>Book again</p><button type='button' onClick={() => navigate('/doctors')} className='mt-2 text-left text-sm font-bold text-sky-700'>Choose provider</button></article>
      </section>
      <section className='health-card p-5 sm:p-6'>
        <div className='flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between'>
          <div><p className='text-xs font-bold uppercase tracking-[0.16em] text-sky-600'>Home physiotherapy</p><h2 className='mt-1 text-2xl font-extrabold text-slate-900'>Find and book a physiotherapist</h2></div>
          <button type='button' onClick={findNearMe} className='health-button-primary'>{nearbyLoading ? 'Searching...' : 'Find Near Me'}</button>
        </div>
        <div className='mt-5 grid gap-3 sm:grid-cols-2'>
          <label className='text-sm font-bold text-slate-700'>District<select value={district} onChange={(event) => { setDistrict(event.target.value); setTaluka('') }} className='field'><option value=''>All districts</option>{districts.map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</select></label>
          <label className='text-sm font-bold text-slate-700'>Taluka<select value={taluka} onChange={(event) => setTaluka(event.target.value)} disabled={!district} className='field'><option value=''>All talukas</option>{talukas.filter((item) => districts.find((entry) => entry.name === district)?._id === item.districtId).map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</select></label>
        </div>
        {nearbyMessage && <p className='mt-4 rounded-xl bg-sky-50 px-4 py-3 text-sm font-medium text-slate-700'>{nearbyMessage}</p>}
      </section>
      <section className='grid gap-4 lg:grid-cols-[1.4fr_0.6fr]'>
        <div className='health-card p-5'>
          <div className='flex items-center justify-between'><h2 className='text-lg font-bold text-slate-900'>Upcoming appointments</h2><Link to='/my-appointments' className='text-sm font-bold text-sky-700'>View all</Link></div>
          {appointmentsLoading ? <LoadingState label='Loading appointments' /> : upcomingAppointments.length === 0 ? <div className='mt-5 rounded-2xl border border-dashed border-slate-200 p-8 text-center'><Stethoscope className='mx-auto text-slate-400' /><p className='mt-3 font-bold text-slate-800'>No upcoming appointments</p></div> : <div className='mt-4 space-y-3'>{upcomingAppointments.slice(0, 3).map((item) => <div key={item._id} className='rounded-xl border border-slate-200 p-4'><p className='font-bold text-slate-900'>{item.docData?.name || 'Physiotherapist'}</p><p className='mt-1 text-sm text-slate-600'>{item.slotTime} · {item.slotDate}</p></div>)}</div>}
        </div>
        <div className='health-card p-5'>
          <h2 className='text-lg font-bold text-slate-900'>Quick actions</h2>
          <div className='mt-4 grid gap-2'>
            <button type='button' onClick={() => navigate('/doctors')} className='health-button-primary w-full'>Find physiotherapist</button>
            <button type='button' onClick={() => navigate('/my-appointments')} className='health-button-secondary w-full'>My appointments</button>
            <button type='button' onClick={() => navigate('/care-plan')} className='health-button-secondary w-full'>Care plan</button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
