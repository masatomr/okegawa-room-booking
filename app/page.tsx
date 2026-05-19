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
      <header className="bg-blue-900 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 text-blue-200" />
            <div>
              <h1 className="text-lg font-bold leading-tight">桶川ワード　部屋予約</h1>
              <p className="text-xs text-blue-300">末日聖徒イエス・キリスト教会</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-5">
        {successMessage && (
          <div className="bg-green-50 border border-green-300 text-green-800 rounded-xl px-4 py-3 text-sm font-medium">
            {successMessage}
          </div>
        )}

        {/* 日付＋時間帯フィルター */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-3">
          {/* 日付 */}
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">日曜日を選択</label>
            <div className="relative">
              <select
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="w-full appearance-none bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5 pr-10 text-sm font-semibold text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {sundays.map(d => {
                  const str = formatDate(d)
                  return <option key={str} value={str}>{formatDateJa(str)}</option>
                })}
              </select>
              <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-blue-500 pointer-events-none"/>
            </div>
          </div>

          {/* 時間帯フィルター */}
          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <Clock className="w-3.5 h-3.5 text-gray-400"/>
              <label className="text-xs font-bold text-gray-500">使いたい時間帯で絞り込む（任意）</label>
              {hasTimeFilter && (
                <button onClick={clearTimeFilter} className="ml-auto text-xs text-gray-400 hover:text-gray-600 flex items-center gap-0.5">
                  <X className="w-3 h-3"/>クリア
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <select
                  value={filterStart}
                  onChange={e => handleFilterStartChange(e.target.value)}
                  className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 pr-8 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="">開始時刻</option>
                  {TIME_SLOTS.filter(s => s !== '17:00').map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-2.5 w-3.5 h-3.5 text-gray-400 pointer-events-none"/>
              </div>
              <span className="text-gray-400 text-sm font-medium">〜</span>
              <div className="relative flex-1">
                <select
                  value={filterEnd}
                  onChange={e => setFilterEnd(e.target.value)}
                  disabled={!filterStart}
                  className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 pr-8 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50"
                >
                  <option value="">終了時刻</option>
                  {endSlotOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-2.5 w-3.5 h-3.5 text-gray-400 pointer-events-none"/>
              </div>
            </div>
          </div>

          {/* 状態の説明 */}
          <p className="text-xs text-gray-400 leading-relaxed">
            {hasTimeFilter
              ? <>　<span className="text-blue-500 font-medium">青</span>=空き　<span className="text-red-400 font-medium">赤</span>=その時間は予約済み　|　部屋をタップして予約</>
              : <>　<span className="text-blue-500 font-medium">青</span>=その日に予約なし　<span className="text-orange-400 font-medium">オレンジ</span>=予約あり（時間帯によって空きあり）　|　時間帯を選ぶと正確に確認できます</>
            }
          </p>
        </div>

        {loadingReservations && (
          <div className="text-center text-sm text-gray-400 py-2">読み込み中...</div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <FloorPlan1F
            selectedRoomId={selectedRoom}
            reservedRoomIds={conflictingRoomIds()}
            partialRoomIds={partialRoomIds()}
            onRoomClick={handleRoomClick}
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <FloorPlan2F
            selectedRoomId={selectedRoom}
            reservedRoomIds={conflictingRoomIds()}
            partialRoomIds={partialRoomIds()}
            onRoomClick={handleRoomClick}
          />
        </div>

        {reservations.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <h2 className="text-sm font-bold text-gray-700 mb-3">
              {formatDateJa(selectedDate)} の予約一覧
              {hasTimeFilter && <span className="text-xs font-normal text-gray-400 ml-2">（{filterStart}〜{filterEnd}で絞り込み中）</span>}
            </h2>
            <div className="space-y-1">
              {reservations
                .filter(r => !hasTimeFilter || (
                  timeToMinutes(r.start_time.slice(0,5)) < timeToMinutes(filterEnd) &&
                  timeToMinutes(r.end_time.slice(0,5)) > timeToMinutes(filterStart)
                ))
                .sort((a, b) => a.start_time.localeCompare(b.start_time))
                .map(r => (
                  <div key={r.id} className="flex items-center gap-3 text-sm py-2 border-b border-gray-50 last:border-0">
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                      {ROOMS[r.room_id] ?? r.room_id}
                    </span>
                    <span className="text-gray-500 whitespace-nowrap">
                      {r.start_time.slice(0,5)}〜{r.end_time.slice(0,5)}
                    </span>
                    <span className="text-gray-700 truncate">{r.organization}</span>
                    <span className="text-gray-400 text-xs truncate ml-auto">{r.reserver_name}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="text-center pb-6">
          <a href="/admin" className="text-xs text-gray-400 hover:text-gray-600 underline">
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
