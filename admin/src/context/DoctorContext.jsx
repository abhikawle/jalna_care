import { useCallback, useState } from "react";
import axios from 'axios'
import { toast } from 'react-toastify'
import PropTypes from 'prop-types'
import { DoctorContext } from './DoctorContextContext'

const DoctorContextProvider = (props) => {

    const backendUrl = import.meta.env.VITE_BACKEND_URL


    const [dToken, setDToken] = useState(localStorage.getItem('dToken') ? localStorage.getItem('dToken') : '')
    const [appointments, setAppointments] = useState([])
    const [dashData, setDashData] = useState(false)
    const [profileData, setProfileData] = useState(false)

    // Getting Doctor appointment data from Database using API
    const getAppointments = useCallback(async () => {
        try {

            const { data } = await axios.get(backendUrl + '/api/doctor/appointments', { headers: { dToken } })

            if (data.success) {
                setAppointments(data.appointments.reverse())
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }, [backendUrl, dToken])

    // Getting Doctor profile data from Database using API
    const getProfileData = useCallback(async () => {
        try {

            const { data } = await axios.get(backendUrl + '/api/doctor/profile', { headers: { dToken } })
            setProfileData(data.profileData)

        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }, [backendUrl, dToken])

    // Function to cancel doctor appointment using API
    const cancelAppointment = async (appointmentId) => {

        try {

            const { data } = await axios.post(backendUrl + '/api/doctor/cancel-appointment', { appointmentId }, { headers: { dToken } })

            if (data.success) {
                toast.success(data.message)
                getAppointments()
                // after creating dashboard
                getDashData()
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            toast.error(error.message)
            console.log(error)
        }

    }

    // Function to Mark appointment completed using API
    const completeAppointment = async (appointmentId) => {

        try {

            const { data } = await axios.post(backendUrl + '/api/doctor/complete-appointment', { appointmentId }, { headers: { dToken } })

            if (data.success) {
                toast.success(data.message)
                getAppointments()
                // Later after creating getDashData Function
                getDashData()
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            toast.error(error.message)
            console.log(error)
        }

    }

    const rescheduleAppointment = async (appointmentId) => {
        const slotDate = window.prompt('Enter new appointment date (YYYY-MM-DD)')
        if (!slotDate) return
        const slotTime = window.prompt('Enter new appointment time (HH:MM, 24-hour)')
        if (!slotTime) return
        try {
            const { data } = await axios.post(
                backendUrl + '/api/doctor/reschedule-appointment',
                { appointmentId, slotDate, slotTime },
                { headers: { dToken } }
            )
            if (data.success) {
                toast.success(data.message)
                getAppointments()
                getDashData()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const updateAppointmentStatus = async (appointmentId, status) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/doctor/update-status',
                { appointmentId, status },
                { headers: { dToken } }
            )
            if (data.success) {
                toast.success(data.message)
                getAppointments()
                getDashData()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const generateArrivalOtp = async (appointmentId) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/appointment-safety/doctor/generate-arrival-otp',
                { appointmentId },
                { headers: { dToken } }
            )
            if (data.success) {
                window.prompt('Provide this 6-digit arrival code to the patient (expires in 10 minutes):', data.otp)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const respondToReview = async (appointmentId) => {
        const response = window.prompt('Professional response to patient review')
        if (!response) return
        try {
            const { data } = await axios.post(
                backendUrl + '/api/review/respond',
                { appointmentId, response },
                { headers: { dToken } }
            )
            if (data.success) toast.success(data.message)
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    // Getting Doctor dashboard data using API
    const getDashData = useCallback(async () => {
        try {

            const { data } = await axios.get(backendUrl + '/api/doctor/dashboard', { headers: { dToken } })

            if (data.success) {
                setDashData(data.dashData)
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }

    }, [backendUrl, dToken])

    const value = {
        dToken, setDToken, backendUrl,
        appointments,
        getAppointments,
        cancelAppointment,
        completeAppointment,
        rescheduleAppointment,
        updateAppointmentStatus,
        generateArrivalOtp,
        respondToReview,
        dashData, getDashData,
        profileData, setProfileData,
        getProfileData,
    }

    return (
        <DoctorContext.Provider value={value}>
            {props.children}
        </DoctorContext.Provider>
    )


}

export default DoctorContextProvider

DoctorContextProvider.propTypes = {
    children: PropTypes.node.isRequired
}