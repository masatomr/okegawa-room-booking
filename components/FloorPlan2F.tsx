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
    return id === selectedRoomId ? 'white' : '#1e3a5f'
  }

  function Room({ id, x, y, w, h, label, fontSize = 16, sub }: { id: string; x: number; y: number; w: number; h: number; label: string; fontSize?: number; sub?: string }) {
    return (
      <g style={{ cursor: 'pointer' }} onClick={() => onRoomClick(id)}>
        <rect x={x} y={y} width={w} height={h} fill={fill(id)} stroke="#374151" strokeWidth="1.5"/>
        <text x={x + w/2} y={y + h/2 + (sub ? -6 : 5)} textAnchor="middle" fontSize={fontSize} fill={textColor(id)} fontWeight="700" style={{pointerEvents:'none'}}>{label}</text>
        {sub && <text x={x + w/2} y={y + h/2 + 14} textAnchor="middle" fontSize="9" fill={textColor(id)} style={{pointerEvents:'none'}}>{sub}</text>}
      </g>
    )
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="text-xs font-bold text-gray-400 mb-1 px-1">2F</div>
      <svg viewBox="0 0 700 300" className="w-full max-w-2xl border border-gray-200 rounded-lg bg-white">
        {/* 予約不可エリア */}
        <rect x="168" y="8" width="90" height="120" fill="#f3f4f6" stroke="#374151" strokeWidth="1.5"/>
        <text x="213" y="35" textAnchor="middle" fontSize="9" fill="#9ca3af">階段</text>
        <rect x="196" y="44" width="56" height="28" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1"/>
        <text x="224" y="62" textAnchor="middle" fontSize="7.5" fill="#6b7280">エレベーター</text>

        <rect x="258" y="8" width="120" height="120" fill="#f0f9ff" stroke="#374151" strokeWidth="1.5" strokeDasharray="6,3"/>
        <text x="318" y="72" textAnchor="middle" fontSize="10" fill="#6b7280">パーテーション1</text>

        <rect x="108" y="160" width="58" height="60" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="137" y="185" textAnchor="middle" fontSize="8" fill="#374151">多目的</text>
        <text x="137" y="198" textAnchor="middle" fontSize="8" fill="#374151">トイレ</text>
        <rect x="108" y="220" width="58" height="50" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="137" y="249" textAnchor="middle" fontSize="8" fill="#374151">授乳室</text>

        <rect x="256" y="160" width="122" height="110" fill="#f0f9ff" stroke="#374151" strokeWidth="1.5" strokeDasharray="6,3"/>
        <text x="317" y="218" textAnchor="middle" fontSize="10" fill="#6b7280">パーテーション2</text>

        {/* 予約可能部屋 */}
        <Room id="201" x={8} y={8} w={160} h={120} label="201" fontSize={18}/>
        <Room id="chapel" x={378} y={8} w={314} h={262} label="礼拝堂" fontSize={22}/>
        <Room id="202" x={8} y={160} w={100} h={110} label="202" fontSize={16}/>
        <Room id="kitchen" x={166} y={160} w={90} h={110} label="台所" fontSize={13} sub="(キッチン)"/>

        {/* 凡例 */}
        <rect x="8" y="278" width="10" height="10" fill="#dbeafe" stroke="#9ca3af" strokeWidth="0.5"/>
        <text x="22" y="287" fontSize="9" fill="#374151">予約可能</text>
        <rect x="80" y="278" width="10" height="10" fill="#fed7aa" stroke="#9ca3af" strokeWidth="0.5"/>
        <text x="94" y="287" fontSize="9" fill="#374151">予約あり</text>
        <rect x="158" y="278" width="10" height="10" fill="#fca5a5" stroke="#9ca3af" strokeWidth="0.5"/>
        <text x="172" y="287" fontSize="9" fill="#374151">予約済（時間帯重複）</text>
      </svg>
    </div>
  )
}
