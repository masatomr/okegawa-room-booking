'use client'

import { useState, useEffect, useCallback } from 'react'
import { Calendar, ChevronDown } from 'lucide-react'
import FloorPlan1F from '@/components/FloorPlan1F'
import FloorPlan2F from '@/components/FloorPlan2F'
import BookingModal from '@/components/BookingModal'
import { Reservation } from '@/types'
import { getUpcomingSundays, formatDate, formatDateJa } from '@/lib/utils'

const ROOMS: Record<string, string> = {
  '101': '101号室', '102': '102号室', '103': '103号室',
  '104': '104号室', '105': '105号室', '106': '106号室（バプテスマフォント）',
  '107': '107号室', '108': '108号室', '109': '109号室',
  '201': '201号室', '202': '202号室',
  'kitchen': '台所（キッチン）', 'chapel': '礼拝堂',
}

export default function Home() {
  const sundays = getUpcomingSundays(4)
  const [selectedDate, setSelectedDate] = useState(formatDate(sundays[0]))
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

  function reservedRoomsForDate(): string[] {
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

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {successMessage && (
          <div className="bg-green-50 border border-green-300 text-green-800 rounded-xl px-4 py-3 text-sm font-medium">
            {successMessage}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
            予約する日曜日を選択
          </label>
          <div className="relative">
            <select
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="w-full appearance-none bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 pr-10 text-sm font-semibold text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {sundays.map(d => {
                const str = formatDate(d)
                return <option key={str} value={str}>{formatDateJa(str)}</option>
              })}
            </select>
            <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-blue-500 pointer-events-none"/>
          </div>
        </div>

        <p className="text-sm text-gray-500 px-1">
          フロア図の部屋をタップして予約できます。
          <span className="text-red-400 font-medium">赤</span>は予約済み、
          <span className="text-blue-500 font-medium">青</span>は予約可能です。
        </p>

        {loadingReservations && (
          <div className="text-center text-sm text-gray-400 py-2">読み込み中...</div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <FloorPlan1F
            selectedRoomId={selectedRoom}
            reservedRoomIds={reservedRoomsForDate()}
            onRoomClick={handleRoomClick}
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <FloorPlan2F
            selectedRoomId={selectedRoom}
            reservedRoomIds={reservedRoomsForDate()}
            onRoomClick={handleRoomClick}
          />
        </div>

        {reservations.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <h2 className="text-sm font-bold text-gray-700 mb-3">
              {formatDateJa(selectedDate)} の予約一覧
            </h2>
            <div className="space-y-2">
              {reservations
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
        />
      )}
    </div>
  )
}
