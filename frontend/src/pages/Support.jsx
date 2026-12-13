import { useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from '../context/AppContextContext'
import PageHeader from '../components/PageHeader'

const Support = () => {
  const { backendUrl, token } = useContext(AppContext)
  const [category, setCategory] = useState('general')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [appointmentId, setAppointmentId] = useState('')
  const [tickets, setTickets] = useState([])

  const load = useCallback(async () => {
    const { data } = await axios.get(`${backendUrl}/api/support/mine`, { headers: { token } })
    if (data.success) setTickets(data.tickets || [])
  }, [backendUrl, token])

  useEffect(() => { if (token) load().catch(() => setTickets([])) }, [load, token])

  const submit = async (event) => {
    event.preventDefault()
    try {
      const { data } = await axios.post(`${backendUrl}/api/support/create`, { category, subject, description, appointmentId: appointmentId || null }, { headers: { token } })
      if (data.success) {
        toast.success(`Support ticket ${data.ticket.ticketNumber} created.`)
        setSubject('')
        setDescription('')
        setAppointmentId('')
        load()
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  return (
    <div className='mx-auto max-w-4xl space-y-5'>
      <PageHeader title='Support' description='Create and track appointment or account support requests.' />
      <form onSubmit={submit} className='space-y-3 rounded-2xl border border-slate-200 bg-white p-5'>
        <select value={category} onChange={(event) => setCategory(event.target.value)} className='field'><option value='general'>General inquiry</option><option value='appointment'>Appointment</option><option value='professional'>Professional</option><option value='payment'>Payment</option><option value='technical'>Technical issue</option><option value='safety'>Safety concern</option></select>
        <input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder='Subject' className='field' maxLength='200' required />
        <input value={appointmentId} onChange={(event) => setAppointmentId(event.target.value)} placeholder='Appointment ID (optional)' className='field' />
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder='Describe the issue' className='field' rows='5' maxLength='3000' required />
        <button className='min-h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-white'>Create support ticket</button>
      </form>
      <section className='space-y-3'>{tickets.map((ticket) => <article key={ticket._id} className='rounded-2xl border border-slate-200 bg-white p-4'><div className='flex justify-between gap-3'><div><p className='font-semibold text-slate-900'>{ticket.ticketNumber} · {ticket.subject}</p><p className='mt-1 text-sm text-slate-600'>{ticket.description}</p></div><span className='shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold'>{ticket.status}</span></div>{ticket.adminResponses?.length > 0 && <div className='mt-3 border-t pt-3 text-sm text-slate-700'>{ticket.adminResponses.map((response, index) => <p key={index}>{response.message}</p>)}</div>}</article>)}</section>
    </div>
  )
}

export default Support
