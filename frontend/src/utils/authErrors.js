const isInvalidSessionError = (error) => {
  const message = String(error?.response?.data?.message || error?.message || '').toLowerCase()
  return error?.response?.status === 401 || message.includes('invalid signature') || message.includes('jwt') || message.includes('not authorized') || message.includes('session expired')
}

export default isInvalidSessionError
