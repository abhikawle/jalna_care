import { Bell, CircleHelp } from 'lucide-react'
import { useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { AppContext } from '../context/AppContextContext'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'

const Notifications = () => {
  const { backendUrl, token } = useContext(AppContext)
  const [notifications, setNotifications] = useState([])

  const loadNotifications = useCallback(async () => {
    const { data } = await axios.get(`${backendUrl}/api/notifications/patient`, { headers: { token } })
    if (data.success) setNotifications(data.notifications || [])
  }, [backendUrl, token])

  useEffect(() => {
    if (token) loadNotifications().catch(() => setNotifications([]))
  }, [loadNotifications, token])

  const markRead = async (notificationId) => {
    await axios.post(`${backendUrl}/api/notifications/patient/read`, { notificationId }, { headers: { token } })
    setNotifications((current) => current.map((item) => item._id === notificationId ? { ...item, read: true } : item))
  }

  return (
    <div className='mx-auto max-w-3xl'>
      <PageHeader title='Notifications' description='Updates related to your appointments and account.' />
      {notifications.length === 0 ? (
        <section className='rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm'>
          <span className='mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-primary'><Bell size={22} /></span>
          <h2 className='mt-4 text-lg font-semibold text-slate-900'>No notifications to show</h2>
          <p className='mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600'>Appointment updates will appear here.</p>
          <div className='mt-5 flex flex-wrap justify-center gap-3'>
            <Link to='/my-appointments' className='rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white'>My appointments</Link>
            <Link to='/contact' className='inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700'><CircleHelp size={16} />Help &amp; Support</Link>
          </div>
        </section>
      ) : (
        <section className='space-y-3'>
          {notifications.map((item) => (
            <article key={item._id} className={`rounded-xl border p-4 ${item.read ? 'border-slate-200 bg-white' : 'border-primary/30 bg-primary/5'}`}>
              <div className='flex items-start justify-between gap-3'>
                <div><h2 className='font-semibold text-slate-900'>{item.title}</h2><p className='mt-1 text-sm text-slate-600'>{item.message}</p><time className='mt-2 block text-xs text-slate-400'>{new Date(item.createdAt).toLocaleString()}</time></div>
                {!item.read && <button type='button' onClick={() => markRead(item._id)} className='shrink-0 rounded-lg border border-primary px-3 py-1 text-xs font-semibold text-primary'>Mark read</button>}
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  )
}

export default Notifications
