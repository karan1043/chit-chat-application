import { Dashboard } from '@/components/home/dashboard'
import { Landing } from '@/components/home/landing'
import { getUserRooms } from '@/lib/rooms'
import { getCurrentUser } from '@/lib/session'
import { safeNextPath } from '@/lib/validation'

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const user = await getCurrentUser()
  if (!user) {
    const next = safeNextPath((await searchParams).next)
    const inviteCode = next.startsWith('/room/') ? next.slice(6) : undefined
    return <Landing next={next === '/' ? undefined : next} inviteCode={inviteCode} />
  }
  const rooms = await getUserRooms(user.id)
  return <Dashboard user={user} rooms={rooms} />
}
