import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import axios from 'axios'
import PropTypes from 'prop-types'
import isInvalidSessionError from '../utils/authErrors'
import { AppContext } from './AppContextContext'

const AppContextProvider = (props) => {

    const currencySymbol = '₹'
   const backendUrl = import.meta.env.VITE_BACKEND_URL

    const clearInvalidToken = useCallback(() => {
        localStorage.removeItem('token')
        setToken('')
        setUserData(false)
    }, [])

    const [doctors, setDoctors] = useState([])
    const [districts, setDistricts] = useState([])
    const [talukas, setTalukas] = useState([])
    const [token, setToken] = useState(localStorage.getItem('token') ? localStorage.getItem('token') : '')
    const [userData, setUserData] = useState(false)

    // Getting Doctors using API
    const getDoctosData = useCallback(async () => {
        if (!token) {
            setDoctors([])
            return
        }

        try {

            const { data } = await axios.get(backendUrl + '/api/doctor/list', { headers: { token } })
            if (data.success) {
                setDoctors(data.doctors)
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error)
            if (isInvalidSessionError(error)) {
                clearInvalidToken()
                return
            }
            toast.error(error.message)
        }

    }, [backendUrl, clearInvalidToken, token])

    const getLocationHierarchy = useCallback(async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/location/hierarchy')
            if (data.success) {
                setDistricts(data.districts || [])
                setTalukas(data.talukas || [])
            }
        } catch (error) {
            console.log(error)
            toast.error(error.response?.data?.message || 'Unable to load Maharashtra locations.')
        }
    }, [backendUrl])

    // Getting User Profile using API
    const loadUserProfileData = useCallback(async () => {

        if (!token) {
            return
        }

        try {

            const { data } = await axios.get(backendUrl + '/api/user/get-profile', { headers: { token } })

            if (data.success) {
                setUserData(data.userData)
            } else {
                clearInvalidToken()
                toast.error(data.message)
            }

        } catch (error) {
            const message = error.response?.data?.message || error.message || 'Authentication failed'
            console.log(error)

            if (isInvalidSessionError(error)) {
                clearInvalidToken()
                return
            }

            toast.error(message)
        }

    }, [backendUrl, clearInvalidToken, token])

    useEffect(() => {
        getDoctosData()
    }, [getDoctosData])

    useEffect(() => {
        getLocationHierarchy()
    }, [getLocationHierarchy])

    useEffect(() => {
        if (token) {
            loadUserProfileData()
        }
    }, [loadUserProfileData, token])

    const value = {
        doctors, getDoctosData,
        districts, talukas,
        currencySymbol,
        backendUrl,
        token, setToken,
        userData, setUserData, loadUserProfileData, clearInvalidToken
    }

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )

}

export default AppContextProvider

AppContextProvider.propTypes = {
    children: PropTypes.node.isRequired
}