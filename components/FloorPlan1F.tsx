'use client'

type Props = {
  selectedRoomId: string | null
  reservedRoomIds: string[]
  partialRoomIds: string[]
  onRoomClick: (roomId: string) => void
}

const RESERVABLE = ['101','102','103','104','105','106','107','108','109']

export default function FloorPlan1F({ selectedRoomId, reservedRoomIds, partialRoomIds, onRoomClick }: Props) {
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

  function Room({ id, x, y, w, h, label, sub, fontSize = 13 }: {
    id: string; x: number; y: number; w: number; h: number
    label: string; sub?: string; fontSize?: number
  }) {
    return (
      <g style={{ cursor: 'pointer' }} onClick={() => onRoomClick(id)}>
        <rect x={x} y={y} width={w} height={h} fill={fill(id)} stroke={stroke(id)} strokeWidth="1.5" rx="2"/>
        <text x={x + w/2} y={y + h/2 + (sub ? -7 : 5)} textAnchor="middle"
          fontSize={fontSize} fill={textColor(id)} fontWeight="700" style={{ pointerEvents: 'none' }}>{label}</text>
        {sub && <text x={x + w/2} y={y + h/2 + 9} textAnchor="middle"
          fontSize="7.5" fill={textColor(id)} style={{ pointerEvents: 'none' }}>{sub}</text>}
      </g>
    )
  }

  function Fixed({ x, y, w, h, label, sub, shade = '#e2e8f0' }: {
    x: number; y: number; w: number; h: number; label: string; sub?: string; shade?: string
  }) {
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} fill={shade} stroke="#94a3b8" strokeWidth="1.2" rx="2"/>
        <text x={x + w/2} y={y + h/2 + (sub ? -5 : 4)} textAnchor="middle" fontSize="8.5" fill="#475569" fontWeight="500">{label}</text>
        {sub && <text x={x + w/2} y={y + h/2 + 8} textAnchor="middle" fontSize="7.5" fill="#64748b">{sub}</text>}
      </g>
    )
  }

  // ── Layout constants ──────────────────────────────
  // Top section:    y=10  → 120 (h=110)
  // Corridor:       y=120 → 138 (h=18)
  // Bottom section: y=138 → 248 (h=110) ← 上半分と同じ高さ
  // 103 tall room:  y=10,  h=238 (spans all)

  return (
    <div className="w-full overflow-x-auto">
      <p className="text-[11px] font-semibold text-slate-400 mb-1.5 tracking-widest">1F</p>
      <svg viewBox="0 0 790 278" className="w-full border border-slate-200 rounded-xl bg-white shadow-sm">

        {/* ── Building outer outline ── */}
        <rect x="8" y="10" width="686" height="110" fill="none" stroke="#cbd5e1" strokeWidth="1" rx="2"/>
        <rect x="8" y="138" width="686" height="110" fill="none" stroke="#cbd5e1" strokeWidth="1" rx="2"/>

        {/* ── Corridor strip ── */}
        <rect x="8" y="120" width="686" height="18" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1"/>
        <text x="350" y="132" textAnchor="middle" fontSize="7.5" fill="#94a3b8" letterSpacing="3">廊 下</text>

        {/* ── Top row ── */}
        <Fixed x={8}   y={10} w={96} h={110} label="ビショップ室" shade="#cbd5e1"/>
        <Fixed x={104} y={10} w={76} h={64}  label="書記室" shade="#e2e8f0"/>

        <Room id="109" x={180} y={10} w={88} h={110} label="109" fontSize={15}/>

        {/* 階段エリア */}
        <rect x="268" y="10" width="108" height="110" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" rx="2"/>
        <text x="322" y="28" textAnchor="middle" fontSize="8" fill="#94a3b8" fontWeight="500">階段</text>
        <Fixed x={275} y={34} w={44} h={30} label="用具室" shade="#e2e8f0"/>
        <Fixed x={323} y={34} w={47} h={30} label="EV" shade="#e2e8f0"/>

        {/* 玄関ホール */}
        <rect x="376" y="10" width="88" height="110" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" rx="2"/>
        <text x="420" y="63" textAnchor="middle" fontSize="8.5" fill="#475569" fontWeight="500">玄関</text>
        <text x="420" y="76" textAnchor="middle" fontSize="8.5" fill="#475569" fontWeight="500">ホール</text>

        {/* クローク・用具室 */}
        <Fixed x={464} y={10} w={60} h={52} label="クローク" shade="#e2e8f0"/>
        <Fixed x={464} y={62} w={60} h={58} label="用具室" shade="#e2e8f0"/>

        <Room id="101" x={524} y={10} w={76} h={110} label="101" fontSize={15}/>
        <Room id="102" x={600} y={10} w={76} h={110} label="102" fontSize={15}/>

        {/* 103: tall, spans top+corridor+bottom */}
        <Room id="103" x={676} y={10} w={70} h={238} label="103" fontSize={15}/>

        {/* ── Bottom row (h=110, same as top) ── */}
        <Fixed x={8}   y={138} w={96} h={110} label="神殿家族" sub="歴史センター" shade="#cbd5e1"/>
        <Room id="108" x={104} y={138} w={76} h={110} label="108" fontSize={15}/>
        <Room id="107" x={180} y={138} w={88} h={110} label="107" fontSize={15}/>
        <Fixed x={268} y={138} w={108} h={110} label="男性" sub="お手洗い" shade="#cbd5e1"/>
        <Room id="106" x={376} y={138} w={88} h={110} label="106" sub="バプテスマフォント" fontSize={12}/>
        <Fixed x={464} y={138} w={60} h={110} label="女性" sub="お手洗い" shade="#cbd5e1"/>
        <Room id="105" x={524} y={138} w={76} h={110} label="105" fontSize={15}/>
        <Room id="104" x={600} y={138} w={76} h={110} label="104" fontSize={15}/>

        {/* ── Legend ── */}
        <rect x="8"   y="260" width="9" height="9" fill="#dbeafe" stroke="#94a3b8" strokeWidth="0.5" rx="1"/>
        <text x="21"  y="268" fontSize="8.5" fill="#475569">予約可能</text>
        <rect x="78"  y="260" width="9" height="9" fill="#fed7aa" stroke="#94a3b8" strokeWidth="0.5" rx="1"/>
        <text x="91"  y="268" fontSize="8.5" fill="#475569">予約あり</text>
        <rect x="148" y="260" width="9" height="9" fill="#fca5a5" stroke="#94a3b8" strokeWidth="0.5" rx="1"/>
        <text x="161" y="268" fontSize="8.5" fill="#475569">時間帯重複</text>
        <rect x="232" y="260" width="9" height="9" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.5" rx="1"/>
        <text x="245" y="268" fontSize="8.5" fill="#475569">予約不可</text>
      </svg>
    </div>
  )
}
