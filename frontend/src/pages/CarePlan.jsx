import { useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { AppContext } from '../context/AppContextContext'
import PageHeader from '../components/PageHeader'
import { toast } from 'react-toastify'

const CarePlan = () => {
  const { backendUrl, token } = useContext(AppContext)
  const [records, setRecords] = useState([])
  const [packages, setPackages] = useState([])
  const [recurring, setRecurring] = useState([])
  const [recurringForm, setRecurringForm] = useState({ doctorId: '', startDate: '', startTime: '', consultationType: 'in-clinic', frequency: 'weekly', occurrences: 4 })

  const load = useCallback(async () => {
    try {
      const [recordResponse, packageResponse, recurringResponse] = await Promise.all([
        axios.get(`${backendUrl}/api/treatment/patient/list`, { headers: { token } }),
        axios.get(`${backendUrl}/api/p1/packages`),
        axios.get(`${backendUrl}/api/p1/recurring/mine`, { headers: { token } })
      ])
      setRecords(recordResponse.data.records || [])
      setPackages(packageResponse.data.packages || [])
      setRecurring(recurringResponse.data.recurring || [])
    } catch {
      // Runtime database availability may be resolved later.
    }
  }, [backendUrl, token])

  useEffect(() => {
    if (token) load()
  }, [load, token])

  const purchasePackage = async (packageId) => {
    try {
      await axios.post(`${backendUrl}/api/p1/packages/purchase`, { packageId }, { headers: { token } })
      toast.success('Package selection recorded.')
      load()
    } catch (error) {
      toast?.error?.(error.response?.data?.message || error.message)
    }
  }

  const createRecurring = async (event) => {
    event.preventDefault()
    try {
      await axios.post(`${backendUrl}/api/p1/recurring/create`, recurringForm, { headers: { token } })
      toast.success('Recurring care series created.')
      load()
    } catch (error) {
      toast?.error?.(error.response?.data?.message || error.message)
    }
  }

  return (
    <div className='mx-auto max-w-5xl space-y-5'>
      <PageHeader title='Care plans and progress' description='Review physiotherapy records, recurring care and session packages.' />
      <section className='grid gap-4 lg:grid-cols-2'>
        <div className='rounded-2xl border border-slate-200 bg-white p-5'>
          <h2 className='font-semibold text-slate-900'>Treatment records</h2>
          <div className='mt-3 space-y-2'>{records.map((record) => <article key={record._id} className='rounded-xl border p-3 text-sm'><p className='font-semibold'>{record.title}</p><p className='mt-1 text-slate-600'>{record.recordType}</p></article>)}</div>
          {records.length === 0 && <p className='mt-3 text-sm text-slate-500'>No treatment records yet.</p>}
        </div>
        <div className='rounded-2xl border border-slate-200 bg-white p-5'>
          <h2 className='font-semibold text-slate-900'>Recurring care</h2>
          <div className='mt-3 space-y-2'>{recurring.map((item) => <article key={item._id} className='rounded-xl border p-3 text-sm'><p className='font-semibold'>{item.frequency} · {item.occurrences} sessions</p><p className='text-slate-600'>{item.startDate} at {item.startTime}</p></article>)}</div>
          {recurring.length === 0 && <p className='mt-3 text-sm text-slate-500'>No recurring care series yet.</p>}
        </div>
      </section>
      <section className='rounded-2xl border border-slate-200 bg-white p-5'>
        <h2 className='font-semibold text-slate-900'>Create recurring care series</h2>
        <form onSubmit={createRecurring} className='mt-3 grid gap-3 md:grid-cols-2'>
          <input value={recurringForm.doctorId} onChange={(event) => setRecurringForm({ ...recurringForm, doctorId: event.target.value })} placeholder='Physiotherapist ID' className='field' required />
          <input type='date' value={recurringForm.startDate} onChange={(event) => setRecurringForm({ ...recurringForm, startDate: event.target.value })} className='field' required />
          <input type='time' value={recurringForm.startTime} onChange={(event) => setRecurringForm({ ...recurringForm, startTime: event.target.value })} className='field' required />
          <select value={recurringForm.frequency} onChange={(event) => setRecurringForm({ ...recurringForm, frequency: event.target.value })} className='field'><option value='weekly'>Weekly</option><option value='biweekly'>Biweekly</option><option value='monthly'>Monthly</option></select>
          <select value={recurringForm.consultationType} onChange={(event) => setRecurringForm({ ...recurringForm, consultationType: event.target.value })} className='field'><option value='in-clinic'>In clinic</option><option value='home-visit'>Home visit</option><option value='video'>Video</option><option value='same-day'>Same day</option></select>
          <input type='number' min='1' max='52' value={recurringForm.occurrences} onChange={(event) => setRecurringForm({ ...recurringForm, occurrences: Number(event.target.value) })} className='field' required />
          <button className='min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white md:col-span-2'>Create recurring series</button>
        </form>
      </section>
      <section className='rounded-2xl border border-slate-200 bg-white p-5'>
        <h2 className='font-semibold text-slate-900'>Physiotherapy packages</h2>
        <div className='mt-3 grid gap-3 md:grid-cols-2'>{packages.map((item) => <article key={item._id} className='rounded-xl border p-4'><p className='font-semibold'>{item.name}</p><p className='mt-1 text-sm text-slate-600'>{item.sessionCount} sessions · valid for {item.validityDays} days</p><p className='mt-2 font-semibold text-primary'>₹{item.price}</p><button type='button' onClick={() => purchasePackage(item._id)} className='mt-3 min-h-10 rounded-xl border border-primary px-4 text-sm font-semibold text-primary'>Select package</button></article>)}</div>
        {packages.length === 0 && <p className='mt-3 text-sm text-slate-500'>No packages published.</p>}
      </section>
    </div>
  )
}

export default CarePlan
