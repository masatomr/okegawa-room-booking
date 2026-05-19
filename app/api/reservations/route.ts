import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function getClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const room_id = searchParams.get('room_id')
  const date = searchParams.get('date')

  const supabase = getClient()
  let query = supabase.from('reservations').select('*').order('start_time')
  if (room_id) query = query.eq('room_id', room_id)
  if (date) query = query.eq('date', date)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { room_id, date, start_time, end_time, reserver_name, organization } = body

  if (!room_id || !date || !start_time || !end_time || !reserver_name || !organization) {
    return NextResponse.json({ error: '必須項目が不足しています' }, { status: 400 })
  }

  // 重複チェック
  const supabase = getClient()
  const { data: existing } = await supabase
    .from('reservations')
    .select('id, start_time, end_time')
    .eq('room_id', room_id)
    .eq('date', date)

  const startMin = toMin(start_time)
  const endMin = toMin(end_time)

  if (startMin >= endMin) {
    return NextResponse.json({ error: '終了時刻は開始時刻より後にしてください' }, { status: 400 })
  }

  const conflict = (existing ?? []).some(r =>
    toMin(r.start_time) < endMin && toMin(r.end_time) > startMin
  )
  if (conflict) {
    return NextResponse.json({ error: 'その時間帯はすでに予約されています' }, { status: 409 })
  }

  const { data, error } = await supabase
    .from('reservations')
    .insert({ room_id, date, start_time, end_time, reserver_name, organization })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}

function toMin(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
