'use client'

import { useState, useCallback } from 'react'
import { Trash2, LogIn, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Reservation } from '@/types'
import { getUpcomingSundays, formatDate, formatDateJa } from '@/lib/utils'

const ROOMS: Record<string, string> = {
  '101': '101号室', '102': '102号室', '103': '103号室',
  '104': '104号室', '105': '105号室', '106': '106号室（バプテスマフォント）',
  '107': '107号室', '108': '108号室', '109': '109号室',
  '201': '201号室', '202': '202号室',
  'kitchen': '台所（キッチン）', 'chapel': '礼拝堂',
}

export default function AdminPage() {
  const [password, setPassword] = useState('')
  const [authed, setAuthed] = useState(false)
  const [authError, setAuthError] = useState('')
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedDate, setSelectedDate] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const sundays = getUpcomingSundays()

  const fetchReservations = useCallback(async (pw: string, date?: string) => {
    setLoading(true)
    try {
      const url = date ? `/api/admin/reservations?date=${date}` : '/api/admin/reservations'
      const res = await fetch(url, { headers: { 'x-admin-password': pw } })
      if (res.status === 401) { setAuthError('パスワードが違います'); setAuthed(false); return }
      const data = await res.json()
      setReservations(Array.isArray(data) ? data : [])
    } finally {
      setLoading(false)
    }
  }, [])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setAuthError('')
    const res = await fetch('/api/admin/reservations', {
      headers: { 'x-admin-password': password }
    })
    if (res.status === 401) { setAuthError('パスワードが違います'); return }
    setAuthed(true)
    const data = await res.json()
    setReservations(Array.isArray(data) ? data : [])
  }

  async function handleDelete(id: string) {
    setDeleteId(id)
    const res = await fetch(`/api/admin/reservations?id=${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': password }
    })
    setDeleteId(null)
    if (res.ok) {
      setReservations(prev => prev.filter(r => r.id !== id))
    }
  }

  function handleDateFilter(date: string) {
    setSelectedDate(date)
    fetchReservations(password, date || undefined)
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
          <div className="text-center mb-6">
            <h1 className="text-xl font-bold text-gray-900">管理者ログイン</h1>
            <p className="text-sm text-gray-500 mt-1">桶川ワード　部屋予約システム</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">管理者パスワード</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="パスワードを入力"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {authError && <p className="text-sm text-red-600">{authError}</p>}
            <button
              type="submit"
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2"
            >
              <LogIn size={16}/> ログイン
            </button>
          </form>
          <div className="mt-4 text-center">
            <Link href="/" className="text-xs text-gray-400 hover:text-gray-600 underline">← 予約ページに戻る</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-900 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">管理者ページ</h1>
            <p className="text-xs text-blue-300">桶川ワード 部屋予約システム</p>
          </div>
          <Link href="/" className="flex items-center gap-1 text-xs text-blue-200 hover:text-white">
            <ArrowLeft size={14}/> 予約ページへ
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* 日付フィルター */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <label className="block text-xs font-bold text-gray-500 mb-2">日付で絞り込み</label>
          <select
            value={selectedDate}
            onChange={e => handleDateFilter(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">すべての日曜日</option>
            {sundays.map(d => {
              const str = formatDate(d)
              return <option key={str} value={str}>{formatDateJa(str)}</option>
            })}
          </select>
        </div>

        {loading && <div className="text-center text-sm text-gray-400 py-4">読み込み中...</div>}

        {!loading && reservations.length === 0 && (
          <div className="text-center text-sm text-gray-400 py-8">予約はありません</div>
        )}

        {/* 予約一覧 */}
        {reservations.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h2 className="text-sm font-bold text-gray-700">予約一覧（{reservations.length}件）</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {reservations.map(r => (
                <div key={r.id} className="px-4 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                        {ROOMS[r.room_id] ?? r.room_id}
                      </span>
                      <span className="text-xs font-medium text-gray-900">{formatDateJa(r.date)}</span>
                      <span className="text-xs font-semibold text-gray-900">
                        {r.start_time.slice(0,5)}〜{r.end_time.slice(0,5)}
                      </span>
                    </div>
                    <div className="mt-1 flex gap-2 text-xs text-gray-900">
                      <span className="font-medium">{r.organization}</span>
                      <span className="font-medium">／ {r.reserver_name}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(r.id)}
                    disabled={deleteId === r.id}
                    className="flex-shrink-0 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg p-1.5 transition disabled:opacity-40"
                    title="予約を削除"
                  >
                    <Trash2 size={16}/>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
