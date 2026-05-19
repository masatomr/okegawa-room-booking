'use client'

import { useState, useEffect, useCallback } from 'react'
import { Calendar, ChevronDown, Clock, X } from 'lucide-react'
import FloorPlan1F from '@/components/FloorPlan1F'
import FloorPlan2F from '@/components/FloorPlan2F'
import BookingModal from '@/components/BookingModal'
import { Reservation } from '@/types'
import { getUpcomingSundays, formatDate, formatDateJa, generateTimeSlots, timeToMinutes } from '@/lib/utils'

const ROOMS: Record<string, string> = {
  '101': '101号室', '102': '102号室', '103': '103号室',
  '104': '104号室', '105': '105号室', '106': '106号室（バプテスマフォント）',
  '107': '107号室', '108': '108号室', '109': '109号室',
  '201': '201号室', '202': '202号室',
  'kitchen': '台所（キッチン）', 'chapel': '礼拝堂',
}

const TIME_SLOTS = generateTimeSlots()

export default function Home() {
  const sundays = getUpcomingSundays(4)
  const [selectedDate, setSelectedDate] = useState(formatDate(sundays[0]))
  const [filterStart, setFilterStart] = useState('')
  const [filterEnd, setFilterEnd] = useState('')
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loadingReservations, setLoadingReservations] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const fetchReservations = useCallback(async (date: string) => {
    setLoadingReservations(true)
    try {
      const res = await fetch(`/api/reservations?date=${date}`)
      const data = await res.json()
      setReservations(Array.isArray(data) ? data : [])
    } finally {
      setLoadingReservations(false)
    }
  }, [])

  useEffect(() => {
    fetchReservations(selectedDate)
  }, [selectedDate, fetchReservations])

  // 時間帯フィルターが有効かどうか
  const hasTimeFilter = filterStart !== '' && filterEnd !== ''

  // 指定時間帯と重複する予約を持つ部屋（赤）
  function conflictingRoomIds(): string[] {
    if (!hasTimeFilter) return []
    const startMin = timeToMinutes(filterStart)
    const endMin = timeToMinutes(filterEnd)
    return [...new Set(
      reservations
        .filter(r => timeToMinutes(r.start_time.slice(0,5)) < endMin && timeToMinutes(r.end_time.slice(0,5)) > startMin)
        .map(r => r.room_id)
    )]
  }

  // 時間帯未指定時：予約が何かある部屋（オレンジ）
  function partialRoomIds(): string[] {
    if (hasTimeFilter) return []
    return [...new Set(reservations.map(r => r.room_id))]
  }

  function roomReservations(roomId: string): Reservation[] {
    return reservations.filter(r => r.room_id === roomId)
  }

  function handleRoomClick(roomId: string) {
    setSelectedRoom(roomId)
    setShowModal(true)
    setSuccessMessage('')
  }

  function handleBookingSuccess() {
    setShowModal(false)
    setSuccessMessage(`✓ ${ROOMS[selectedRoom!]} を予約しました！`)
    fetchReservations(selectedDate)
    setTimeout(() => setSuccessMessage(''), 4000)
  }

  function clearTimeFilter() {
    setFilterStart('')
    setFilterEnd('')
  }

  // filterStartが変わったらfilterEndが不正なら消す
  function handleFilterStartChange(val: string) {
    setFilterStart(val)
    if (filterEnd && timeToMinutes(filterEnd) <= timeToMinutes(val)) setFilterEnd('')
  }

  const endSlotOptions = TIME_SLOTS.filter(s => s !== '09:00' && (!filterStart || timeToMinutes(s) > timeToMinutes(filterStart)))

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-5 py-4 flex items-center gap-3">
          <div className="bg-blue-600 rounded-lg p-1.5">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight">桶川ワード　部屋予約</h1>
            <p className="text-[11px] text-slate-400 mt-0.5">末日聖徒イエス・キリスト教会</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-5 space-y-4">
        {successMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2">
            <span className="text-emerald-500">✓</span>{successMessage.replace('✓ ', '')}
          </div>
        )}

        {/* ── フィルターカード ── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* 日付行 */}
          <div className="px-5 pt-4 pb-3 border-b border-slate-100">
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">日曜日を選択</label>
            <div className="relative">
              <select
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {sundays.map(d => {
                  const str = formatDate(d)
                  return <option key={str} value={str}>{formatDateJa(str)}</option>
                })}
              </select>
              <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none"/>
            </div>
          </div>

          {/* 時間帯行 */}
          <div className="px-5 py-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400"/>
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">時間帯で絞り込む（任意）</label>
              </div>
              {hasTimeFilter && (
                <button onClick={clearTimeFilter} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors">
                  <X className="w-3 h-3"/>クリア
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <select
                  value={filterStart}
                  onChange={e => handleFilterStartChange(e.target.value)}
                  className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">開始時刻</option>
                  {TIME_SLOTS.filter(s => s !== '17:00').map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none"/>
              </div>
              <span className="text-slate-300 font-medium">—</span>
              <div className="relative flex-1">
                <select
                  value={filterEnd}
                  onChange={e => setFilterEnd(e.target.value)}
                  disabled={!filterStart}
                  className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 pr-8 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <option value="">終了時刻</option>
                  {endSlotOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none"/>
              </div>
            </div>

            {/* ステータス説明 */}
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
              {hasTimeFilter ? (
                <>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-blue-200 inline-block"/>空き</span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-300 inline-block"/>この時間は予約済み</span>
                  <span className="text-[11px] text-blue-500 font-medium">部屋をタップして予約</span>
                </>
              ) : (
                <>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-blue-200 inline-block"/>予約なし</span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-orange-200 inline-block"/>一部予約あり</span>
                  <span className="text-[11px] text-slate-400">↑ 時間帯を選ぶと正確に確認できます</span>
                </>
              )}
            </div>
          </div>
        </div>

        {loadingReservations && (
          <div className="text-center text-sm text-slate-400 py-3">読み込み中...</div>
        )}

        {/* ── フロア図 ── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
          <FloorPlan1F
            selectedRoomId={selectedRoom}
            reservedRoomIds={conflictingRoomIds()}
            partialRoomIds={partialRoomIds()}
            onRoomClick={handleRoomClick}
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
          <FloorPlan2F
            selectedRoomId={selectedRoom}
            reservedRoomIds={conflictingRoomIds()}
            partialRoomIds={partialRoomIds()}
            onRoomClick={handleRoomClick}
          />
        </div>

        {/* ── 予約一覧 ── */}
        {reservations.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700">{formatDateJa(selectedDate)} の予約</h2>
              {hasTimeFilter && <span className="text-xs text-slate-400 bg-slate-50 border border-slate-200 rounded-full px-2 py-0.5">{filterStart}〜{filterEnd}</span>}
            </div>
            <div>
              {reservations
                .filter(r => !hasTimeFilter || (
                  timeToMinutes(r.start_time.slice(0,5)) < timeToMinutes(filterEnd) &&
                  timeToMinutes(r.end_time.slice(0,5)) > timeToMinutes(filterStart)
                ))
                .sort((a, b) => a.start_time.localeCompare(b.start_time))
                .map(r => (
                  <div key={r.id} className="flex items-center gap-3 px-5 py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                    <span className="shrink-0 bg-blue-50 text-blue-700 text-[11px] font-bold px-2 py-1 rounded-lg whitespace-nowrap">
                      {ROOMS[r.room_id] ?? r.room_id}
                    </span>
                    <span className="shrink-0 text-xs font-medium text-slate-500 tabular-nums">
                      {r.start_time.slice(0,5)}–{r.end_time.slice(0,5)}
                    </span>
                    <span className="text-sm text-slate-700 truncate">{r.organization}</span>
                    <span className="text-xs text-slate-400 truncate ml-auto">{r.reserver_name}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="text-center pb-4">
          <a href="/admin" className="text-xs text-slate-400 hover:text-slate-600 transition-colors underline underline-offset-2">
            管理者ページ
          </a>
        </div>
      </main>

      {showModal && selectedRoom && (
        <BookingModal
          roomId={selectedRoom}
          roomName={ROOMS[selectedRoom] ?? selectedRoom}
          date={selectedDate}
          existingReservations={roomReservations(selectedRoom)}
          onClose={() => setShowModal(false)}
          onSuccess={handleBookingSuccess}
          initialStart={filterStart}
          initialEnd={filterEnd}
        />
      )}
    </div>
  )
}
