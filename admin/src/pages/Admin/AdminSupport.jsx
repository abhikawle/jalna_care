import { useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AdminContext } from '../../context/AdminContextContext'
import { AppContext } from '../../context/AppContextContext'

const statuses = ['Open','Under Review','In Progress','Resolved','Closed']

const AdminSupport = () => {
  const { aToken } = useContext(AdminContext)
  const { backendUrl } = useContext(AppContext)
  const [tickets, setTickets] = useState([])

  const loadTickets = useCallback(async () => {
    const { data } = await axios.get(`${backendUrl}/api/support/admin/all`, { headers: { aToken } })
    if (data.success) setTickets(data.tickets || [])
  }, [aToken, backendUrl])

  useEffect(() => {
    if (aToken) loadTickets().catch(() => setTickets([]))
  }, [aToken, loadTickets])

  const updateTicket = async (ticketId, status) => {
    const response = window.prompt('Admin response or resolution note') || ''
    try {
      const { data } = await axios.post(`${backendUrl}/api/support/admin/update`, { ticketId, status, response }, { headers: { aToken } })
      if (data.success) {
        toast.success('Support ticket updated.')
        loadTickets()
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  return (
    <main className='m-5 max-w-6xl'>
      <h1 className='text-2xl font-bold text-gray-800'>Support Tickets</h1>
      <div className='mt-5 space-y-3'>
        {tickets.map((ticket) => (
          <article key={ticket._id} className='rounded-lg border bg-white p-4'>
            <div className='flex flex-wrap justify-between gap-3'><div><p className='font-semibold text-gray-800'>{ticket.ticketNumber} · {ticket.subject}</p><p className='mt-1 text-sm text-gray-600'>{ticket.description}</p></div><span className='rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold'>{ticket.status}</span></div>
            <div className='mt-3 flex flex-wrap gap-2'>{statuses.map((status) => <button key={status} type='button' onClick={() => updateTicket(ticket._id, status)} className='rounded border px-3 py-1 text-xs font-medium text-slate-700'>{status}</button>)}</div>
          </article>
        ))}
        {tickets.length === 0 && <p className='text-sm text-gray-600'>No support tickets.</p>}
      </div>
    </main>
  )
}

export default AdminSupport
