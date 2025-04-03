export function miliesToTimeHM(m: number): string {
  return new Date(m).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}

export function miliesToHMS(milies: number) {
  // const dateObj = new Date(milies).toISOString()
  const date = new Date(milies)

  const h = date.getUTCHours()
  const m = date.getUTCMinutes()
  const s = date.getUTCSeconds()
  // return [hours, minutes, seconds].join(":");
  // return date.toISOString().substr(14, 5)

  return {
    h,
    m,
    s
  }

  // return {
  // h: dateObj.substr(11, 2),
  // m: dateObj.substr(14, 2),
  // s: dateObj.substr(17, 2)
  // }
}
