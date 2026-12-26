'use client'

import { useState, useEffect, useCallback, useSyncExternalStore } from 'react'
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

const noopSubscribe = () => () => {}

export default function Home() {
  // このページはビルド時に静的生成されるため、日付はブラウザ側でだけ計算する。
  // サーバー側でも計算すると、HTML にビルド日の日付が残り、ハイドレーションエラーになる。
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false)
  const sundays = isClient ? getUpcomingSundays() : []
  const [pickedDate, setPickedDate] = useState<string | null>(null)
  const selectedDate = pickedDate ?? (sundays.length > 0 ? formatDate(sundays[0]) : '')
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
    if (!selectedDate) return
    fetchReservations(selectedDate)
  }, [selectedDate, fetchReservations])

  // 予約がある部屋（オレンジ表示）
  function bookedRoomIds(): string[] {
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

        {/* ── 案内 + 日付カード ── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* 案内メッセージ */}
          <div className="px-5 pt-4 pb-3 bg-blue-50 border-b border-blue-100 flex items-start gap-3">
            <Calendar className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-blue-800">日曜日のプログラム後、12:00 以降の予約システムです</p>
              <p className="text-xs text-blue-500 mt-0.5">集会後の時間以外の施設・部屋の予約は幹部書記にご確認ください</p>
            </div>
          </div>
          {/* 日付選択 */}
          <div className="px-5 py-4">
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">日付を選択</label>
            <div className="relative">
              <select
                value={selectedDate}
                onChange={e => setPickedDate(e.target.value)}
                className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {sundays.length === 0 && <option value="">読み込み中...</option>}
                {sundays.map(d => {
                  const str = formatDate(d)
                  return <option key={str} value={str}>{formatDateJa(str)}</option>
                })}
              </select>
              <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none"/>
            </div>
            <div className="mt-2.5 flex gap-4">
              <span className="text-[11px] text-slate-500 flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-blue-200 inline-block"/>予約可能</span>
              <span className="text-[11px] text-slate-500 flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-orange-200 inline-block"/>一部予約あり</span>
              <span className="text-[11px] text-slate-400">部屋をタップして予約</span>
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
            reservedRoomIds={[]}
            partialRoomIds={bookedRoomIds()}
            onRoomClick={handleRoomClick}
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
          <FloorPlan2F
            selectedRoomId={selectedRoom}
            reservedRoomIds={[]}
            partialRoomIds={bookedRoomIds()}
            onRoomClick={handleRoomClick}
          />
        </div>

        {/* ── 予約一覧 ── */}
        {reservations.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700">{formatDateJa(selectedDate)} の予約</h2>
            </div>
            <div>
              {reservations
                .sort((a, b) => a.start_time.localeCompare(b.start_time))
                .map(r => (
                  <div key={r.id} className="flex items-center gap-3 px-5 py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                    <span className="shrink-0 bg-blue-50 text-blue-700 text-[11px] font-bold px-2 py-1 rounded-lg whitespace-nowrap">
                      {ROOMS[r.room_id] ?? r.room_id}
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-slate-900 tabular-nums">
                      {r.start_time.slice(0,5)}–{r.end_time.slice(0,5)}
                    </span>
                    <span className="text-sm font-medium text-slate-900 truncate">{r.organization}</span>
                    <span className="text-xs font-medium text-slate-900 truncate ml-auto">{r.reserver_name}</span>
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
        />
      )}
    </div>
  )
}
