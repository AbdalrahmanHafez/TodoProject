export function miliesToTimeHM(m: number): string {
  return new Date(m).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}

export function miliesToHMS(m: number) {
  const dateObj = new Date(m).toISOString()
  return {
    h: dateObj.substr(11, 2),
    m: dateObj.substr(14, 2),
    s: dateObj.substr(17, 2)
  }
}
