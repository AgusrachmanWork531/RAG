export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return (bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1) + ' ' + units[index]
}

export function relativeTime(date: Date): string {
  const diff = Date.now() - date.getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return minutes + ' min ago'
  const hours = Math.round(minutes / 60)
  if (hours < 24) return hours + ' hours ago'
  const days = Math.round(hours / 24)
  if (days === 1) return 'yesterday'
  if (days < 30) return days + ' days ago'
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
