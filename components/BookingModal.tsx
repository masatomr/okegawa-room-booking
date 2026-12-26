'use client'

import { useState, useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { Reservation } from '@/types'
import { generateTimeSlots, timeToMinutes, formatDateJa } from '@/lib/utils'

type Props = {
  roomId: string
  roomName: string
  date: string
  existingReservations: Reservation[]
  onClose: () => void
  onSuccess: () => void
  initialStart?: string
  initialEnd?: string
}

const SLOTS = generateTimeSlots()

export default function BookingModal({
  roomId, roomName, date, existingReservations, onClose, onSuccess, initialStart = '', initialEnd = ''
}: Props) {
  const [startTime, setStartTime] = useState(initialStart)
  const [endTime, setEndTime] = useState(initialEnd)
  const [reserverName, setReserverName] = useState('')
  const [organization, setOrganization] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const overlayRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const [offsetY, setOffsetY] = useState<number | null>(null)

  // Googleサイトの縦に長い iframe 内では、枠の中央が画面の外になることがある。
  // 枠のうち実際に見えている範囲を測り、その中央までカードをずらす。
  // 直接開いたときは全体が見えているので、ずれは 0 になる。
  useEffect(() => {
    const overlay = overlayRef.current
    const card = cardRef.current
    if (!overlay || !card) return
    const observer = new IntersectionObserver(([entry]) => {
      observer.disconnect()
      const visible = entry.intersectionRect
      const full = entry.boundingClientRect
      if (visible.height === 0) { setOffsetY(0); return }
      const shift = (visible.top + visible.height / 2) - (full.top + full.height / 2)
      const limit = Math.max(0, (full.height - card.offsetHeight) / 2 - 16)
      setOffsetY(Math.min(limit, Math.max(-limit, shift)))
    })
    observer.observe(overlay)
    return () => observer.disconnect()
  }, [])

  // startTimeが変わったらendTimeをリセット
  useEffect(() => {
    setEndTime('')
  }, [startTime])

  function isSlotReserved(slot: string): boolean {
    const slotMin = timeToMinutes(slot)
    return existingReservations.some(r => {
      const s = timeToMinutes(r.start_time.slice(0, 5))
      const e = timeToMinutes(r.end_time.slice(0, 5))
      return slotMin >= s && slotMin < e
    })
  }

  function availableEndSlots(): string[] {
    if (!startTime) return []
    const startMin = timeToMinutes(startTime)
    const result: string[] = []
    for (const slot of SLOTS) {
      const slotMin = timeToMinutes(slot)
      if (slotMin <= startMin) continue
      // 開始から今のslotの間に予約済み区間がないかチェック
      const blocked = existingReservations.some(r => {
        const s = timeToMinutes(r.start_time.slice(0, 5))
        const e = timeToMinutes(r.end_time.slice(0, 5))
        return s < slotMin && e > startMin
      })
      result.push(slot)
      if (blocked) break
    }
    return result
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!startTime || !endTime) { setError('時間帯を選択してください'); return }
    if (!reserverName.trim()) { setError('予約者名を入力してください'); return }
    if (!organization.trim()) { setError('使用目的・組織名を入力してください'); return }

    setLoading(true)
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id: roomId,
          date,
          start_time: startTime,
          end_time: endTime,
          reserver_name: reserverName.trim(),
          organization: organization.trim(),
        }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error || 'エラーが発生しました'); return }
      onSuccess()
    } finally {
      setLoading(false)
    }
  }

  const endSlots = availableEndSlots()

  return (
    <div ref={overlayRef} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div
        ref={cardRef}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
        style={offsetY === null ? { visibility: 'hidden' } : { transform: `translateY(${offsetY}px)` }}
      >
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h2 className="text-lg font-bold text-gray-900">部屋予約</h2>
            <p className="text-sm font-medium text-gray-700">{roomName} ／ {formatDateJa(date)}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={22}/>
          </button>
        </div>

        {/* 既存予約表示 */}
        {existingReservations.length > 0 && (
          <div className="mx-5 mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-xs font-semibold text-amber-700 mb-1">この部屋の予約状況</p>
            {existingReservations.map(r => (
              <p key={r.id} className="text-xs text-amber-800">
                {r.start_time.slice(0,5)}〜{r.end_time.slice(0,5)}　{r.organization}（{r.reserver_name}）
              </p>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* 時間選択 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">開始時刻</label>
              <select
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">選択</option>
                {SLOTS.filter(s => s !== '17:00').map(slot => (
                  <option key={slot} value={slot} disabled={isSlotReserved(slot)}>
                    {slot}{isSlotReserved(slot) ? ' ✕' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">終了時刻</label>
              <select
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                disabled={!startTime}
                className="w-full border rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="">選択</option>
                {endSlots.map(slot => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          </div>

          {startTime && endTime && (
            <div className="text-center text-sm font-medium text-blue-700 bg-blue-50 rounded-lg py-2">
              {startTime}〜{endTime}（{(timeToMinutes(endTime) - timeToMinutes(startTime)) / 60}時間）
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-900 mb-1">予約者名 <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={reserverName}
              onChange={e => setReserverName(e.target.value)}
              placeholder="例：山田 太郎"
              className="w-full border rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-900 mb-1">使用目的・組織名 <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={organization}
              onChange={e => setOrganization(e.target.value)}
              placeholder="例：青少年年会、家族会など"
              className="w-full border rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-60"
          >
            {loading ? '送信中...' : '予約する'}
          </button>
        </form>
      </div>
    </div>
  )
}
