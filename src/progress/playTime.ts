import { localdb, type LocalPlayTime } from '../lib/localdb.ts'

/**
 * Tiempo de juego diario. Se cuenta en el teléfono (funciona sin internet)
 * mientras la app está visible y el niño está en la zona de juego.
 */

/** Cada cuántos segundos se suma tiempo. */
export const TICK_SECONDS = 15
/** Minutos que suma "5 more minutes" del adulto. */
export const BONUS_MINUTES = 10

/** Día local en formato YYYY-MM-DD (el límite se reinicia a medianoche). */
export function localDay(now: Date = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function empty(childId: string, day: string): LocalPlayTime {
  return { childId, day, seconds: 0, bonusSeconds: 0 }
}

export async function getPlayTime(childId: string, now = new Date()): Promise<LocalPlayTime> {
  const day = localDay(now)
  return (await localdb.playTime.get([childId, day])) ?? empty(childId, day)
}

export async function addPlaySeconds(childId: string, seconds: number, now = new Date()): Promise<void> {
  await localdb.transaction('rw', localdb.playTime, async () => {
    const row = await getPlayTime(childId, now)
    await localdb.playTime.put({ ...row, seconds: row.seconds + seconds })
  })
}

/** Un adulto da minutos extra solo por hoy. */
export async function grantBonus(childId: string, minutes = BONUS_MINUTES, now = new Date()): Promise<void> {
  await localdb.transaction('rw', localdb.playTime, async () => {
    const row = await getPlayTime(childId, now)
    await localdb.playTime.put({ ...row, bonusSeconds: row.bonusSeconds + minutes * 60 })
  })
}

/** Segundos que quedan hoy; null si el niño no tiene límite. */
export function remainingSeconds(limitMinutes: number | null, row: LocalPlayTime | undefined): number | null {
  if (!limitMinutes) return null
  return limitMinutes * 60 + (row?.bonusSeconds ?? 0) - (row?.seconds ?? 0)
}

/** Minutos jugados por día en este teléfono (respaldo del reporte sin internet). */
export async function localMinutesByDay(childId: string): Promise<Map<string, number>> {
  const rows = await localdb.playTime.where('childId').equals(childId).toArray()
  return new Map(rows.map((r) => [r.day, Math.round(r.seconds / 60)]))
}
