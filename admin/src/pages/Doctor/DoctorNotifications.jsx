import { useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { DoctorContext } from '../../context/DoctorContextContext'
import { AppContext } from '../../context/AppContextContext'

const DoctorNotifications = () => {
  const { dToken } = useContext(DoctorContext)
  const { backendUrl } = useContext(AppContext)
  const [notifications, setNotifications] = useState([])

  const loadNotifications = useCallback(async () => {
    const { data } = await axios.get(`${backendUrl}/api/notifications/doctor`, { headers: { dToken } })
    if (data.success) setNotifications(data.notifications || [])
  }, [backendUrl, dToken])

  useEffect(() => {
    if (dToken) loadNotifications().catch(() => setNotifications([]))
  }, [dToken, loadNotifications])

  const markRead = async (notificationId) => {
    try {
      await axios.post(`${backendUrl}/api/notifications/doctor/read`, { notificationId }, { headers: { dToken } })
      setNotifications((current) => current.map((item) => item._id === notificationId ? { ...item, read: true } : item))
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  return (
    <main className='m-5 max-w-5xl'>
      <h1 className='text-2xl font-bold text-gray-800'>Notifications</h1>
      <div className='mt-5 space-y-3'>
        {notifications.map((item) => (
          <article key={item._id} className={`rounded-lg border p-4 ${item.read ? 'bg-white' : 'border-primary bg-primary/5'}`}>
            <h2 className='font-semibold text-gray-800'>{item.title}</h2>
            <p className='mt-1 text-sm text-gray-600'>{item.message}</p>
            <div className='mt-2 flex items-center justify-between'><time className='text-xs text-gray-400'>{new Date(item.createdAt).toLocaleString()}</time>{!item.read && <button type='button' onClick={() => markRead(item._id)} className='rounded border border-primary px-3 py-1 text-xs text-primary'>Mark read</button>}</div>
          </article>
        ))}
        {notifications.length === 0 && <p className='text-sm text-gray-600'>No notifications.</p>}
      </div>
    </main>
  )
}

export default DoctorNotifications
