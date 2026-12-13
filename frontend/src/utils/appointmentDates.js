const toDate = (value) => {
  if (!value) return null
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : (() => {
      const [day, month, year] = value.split('_').map(Number)
      return day && month && year ? new Date(year, month - 1, day) : null
    })()
  return parsed && !Number.isNaN(parsed.getTime()) ? parsed : null
}

export default toDate
