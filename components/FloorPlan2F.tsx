'use client'

type Props = {
  selectedRoomId: string | null
  reservedRoomIds: string[]
  partialRoomIds: string[]
  onRoomClick: (roomId: string) => void
}

const RESERVABLE = ['201','202','kitchen','chapel']

export default function FloorPlan2F({ selectedRoomId, reservedRoomIds, partialRoomIds, onRoomClick }: Props) {
  function fill(id: string) {
    if (!RESERVABLE.includes(id)) return '#e5e7eb'
    if (id === selectedRoomId) return '#1e40af'
    if (reservedRoomIds.includes(id)) return '#fca5a5'
    if (partialRoomIds.includes(id)) return '#fed7aa'
    return '#dbeafe'
  }
  function textColor(id: string) {
    return id === selectedRoomId ? 'white' : '#1e293b'
  }
  function stroke(id: string) {
    return id === selectedRoomId ? '#1e3a8a' : '#94a3b8'
  }

  function Room({ id, x, y, w, h, label, sub, fontSize = 16 }: {
    id: string; x: number; y: number; w: number; h: number
    label: string; sub?: string; fontSize?: number
  }) {
    return (
      <g style={{ cursor: 'pointer' }} onClick={() => onRoomClick(id)}>
        <rect x={x} y={y} width={w} height={h} fill={fill(id)} stroke={stroke(id)} strokeWidth="1.5" rx="2"/>
        <text x={x + w/2} y={y + h/2 + (sub ? -7 : 5)} textAnchor="middle"
          fontSize={fontSize} fill={textColor(id)} fontWeight="700" style={{ pointerEvents: 'none' }}>{label}</text>
        {sub && <text x={x + w/2} y={y + h/2 + 9} textAnchor="middle"
          fontSize="9" fill={textColor(id)} style={{ pointerEvents: 'none' }}>{sub}</text>}
      </g>
    )
  }

  function Fixed({ x, y, w, h, label, sub, shade = '#e2e8f0' }: {
    x: number; y: number; w: number; h: number; label: string; sub?: string; shade?: string
  }) {
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} fill={shade} stroke="#94a3b8" strokeWidth="1.2" rx="2"/>
        <text x={x + w/2} y={y + h/2 + (sub ? -4 : 5)} textAnchor="middle" fontSize="8.5" fill="#475569" fontWeight="500">{label}</text>
        {sub && <text x={x + w/2} y={y + h/2 + 9} textAnchor="middle" fontSize="7.5" fill="#64748b">{sub}</text>}
      </g>
    )
  }

  // ── Layout ───────────────────────────────────────────
  // Top:    y=10  → 130 (h=120)
  // Bottom: y=148 → 278 (h=130)  ← 廊下 y=130→148
  // 礼拝堂: spans full height y=10 → 278 (h=268)
  // Chapel starts at x=398

  return (
    <div className="w-full overflow-x-auto">
      <p className="text-[11px] font-semibold text-slate-400 mb-1.5 tracking-widest">2F</p>
      <svg viewBox="0 0 790 305" className="w-full border border-slate-200 rounded-xl bg-white shadow-sm">

        {/* ── Building outlines ── */}
        <rect x="8"  y="10" width="390" height="120" fill="none" stroke="#cbd5e1" strokeWidth="1" rx="2"/>
        <rect x="8"  y="148" width="390" height="130" fill="none" stroke="#cbd5e1" strokeWidth="1" rx="2"/>

        {/* ── Corridor ── */}
        <rect x="8" y="130" width="390" height="18" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1"/>
        <text x="203" y="142" textAnchor="middle" fontSize="7.5" fill="#94a3b8" letterSpacing="3">廊 下</text>

        {/* ── Top row ── */}
        {/* 201: w=196, 階段: x=204 w=108, パーテーション1: x=312 w=86 → total=398 (= パーテーション2と同位置・同幅) */}
        <Room id="201" x={8} y={10} w={196} h={120} label="201" fontSize={20}/>

        {/* 階段エリア */}
        <rect x="204" y="10" width="108" height="120" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" rx="2"/>
        <text x="258" y="30" textAnchor="middle" fontSize="8" fill="#94a3b8" fontWeight="500">階段</text>
        <Fixed x={226} y={44} w={64} h={32} label="エレベーター" shade="#e2e8f0"/>

        {/* パーテーション1 (x=312, w=86 → パーテーション2と同幅・同位置) */}
        <rect x="312" y="10" width="86" height="120" fill="#f0f9ff" stroke="#93c5fd" strokeWidth="1.2" strokeDasharray="6,3" rx="2"/>
        <text x="355" y="68" textAnchor="middle" fontSize="10" fill="#93c5fd">パーテーション</text>
        <text x="355" y="82" textAnchor="middle" fontSize="10" fill="#93c5fd">1</text>

        {/* ── Tall right: 礼拝堂 ── */}
        <Room id="chapel" x={398} y={10} w={384} h={268} label="礼拝堂" fontSize={24}/>

        {/* ── Bottom row ── */}
        <Room id="202" x={8} y={148} w={100} h={130} label="202" fontSize={17}/>

        {/* 多目的トイレ と 授乳室 を横並び */}
        <Fixed x={108} y={148} w={52} h={130} label="多目的" sub="トイレ" shade="#cbd5e1"/>
        <Fixed x={160} y={148} w={52} h={130} label="授乳室" shade="#cbd5e1"/>

        {/* 台所（キッチン） */}
        <Room id="kitchen" x={212} y={148} w={100} h={130} label="台所" sub="(キッチン)" fontSize={14}/>

        {/* パーテーション2 */}
        <rect x="312" y="148" width="86" height="130" fill="#f0f9ff" stroke="#93c5fd" strokeWidth="1.2" strokeDasharray="6,3" rx="2"/>
        <text x="355" y="210" textAnchor="middle" fontSize="10" fill="#93c5fd">パーテーション</text>
        <text x="355" y="224" textAnchor="middle" fontSize="10" fill="#93c5fd">2</text>

        {/* ── Legend ── */}
        <rect x="8"   y="290" width="9" height="9" fill="#dbeafe" stroke="#94a3b8" strokeWidth="0.5" rx="1"/>
        <text x="21"  y="298" fontSize="8.5" fill="#475569">予約可能</text>
        <rect x="78"  y="290" width="9" height="9" fill="#fed7aa" stroke="#94a3b8" strokeWidth="0.5" rx="1"/>
        <text x="91"  y="298" fontSize="8.5" fill="#475569">予約あり</text>
        <rect x="148" y="290" width="9" height="9" fill="#fca5a5" stroke="#94a3b8" strokeWidth="0.5" rx="1"/>
        <text x="161" y="298" fontSize="8.5" fill="#475569">時間帯重複</text>
      </svg>
    </div>
  )
}
