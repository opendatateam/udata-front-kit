// Each call starts a request and invalidates previous ones; the returned check tells if it's still the latest.
export const latestRequest = () => {
  let last = 0
  return () => {
    const request = ++last
    return () => request === last
  }
}
