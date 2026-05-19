'use client'

type Props = {
  selectedRoomId: string | null
  reservedRoomIds: string[]    // 完全に予約済み（時間帯指定時に競合）
  partialRoomIds: string[]     // 部分的に予約あり（時間帯未指定時）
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
    return id === selectedRoomId ? 'white' : '#1e3a5f'
  }

  function Room({ id, x, y, w, h, label, sub }: { id: string; x: number; y: number; w: number; h: number; label: string; sub?: string }) {
    return (
      <g style={{ cursor: 'pointer' }} onClick={() => onRoomClick(id)}>
        <rect x={x} y={y} width={w} height={h} fill={fill(id)} stroke="#374151" strokeWidth="1.5"/>
        <text x={x + w/2} y={y + h/2 + (sub ? -6 : 5)} textAnchor="middle" fontSize="14" fill={textColor(id)} fontWeight="700" style={{pointerEvents:'none'}}>{label}</text>
        {sub && <text x={x + w/2} y={y + h/2 + 14} textAnchor="middle" fontSize="8" fill={textColor(id)} style={{pointerEvents:'none'}}>{sub}</text>}
      </g>
    )
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="text-xs font-bold text-gray-400 mb-1 px-1">1F</div>
      <svg viewBox="0 0 700 295" className="w-full max-w-2xl border border-gray-200 rounded-lg bg-white">
        {/* 予約不可エリア */}
        <rect x="8" y="8" width="88" height="100" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="52" y="60" textAnchor="middle" fontSize="8.5" fill="#374151" fontWeight="600">ビショップ室</text>

        <rect x="96" y="8" width="72" height="60" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="132" y="42" textAnchor="middle" fontSize="9" fill="#374151">書記室</text>

        <rect x="248" y="8" width="100" height="100" fill="#f3f4f6" stroke="#374151" strokeWidth="1.5"/>
        <text x="298" y="28" textAnchor="middle" fontSize="9" fill="#9ca3af">階段</text>
        <rect x="254" y="34" width="40" height="28" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1"/>
        <text x="274" y="52" textAnchor="middle" fontSize="7" fill="#6b7280">用具室</text>
        <rect x="298" y="34" width="44" height="28" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1"/>
        <text x="320" y="52" textAnchor="middle" fontSize="7" fill="#6b7280">EV</text>

        <rect x="348" y="8" width="82" height="100" fill="#f9fafb" stroke="#374151" strokeWidth="1.5"/>
        <text x="389" y="52" textAnchor="middle" fontSize="9" fill="#374151">玄関</text>
        <text x="389" y="65" textAnchor="middle" fontSize="9" fill="#374151">ホール</text>

        <rect x="430" y="8" width="58" height="48" fill="#e5e7eb" stroke="#374151" strokeWidth="1.5"/>
        <text x="459" y="36" textAnchor="middle" fontSize="8" fill="#6b7280">クローク</text>
        <rect x="430" y="56" width="58" height="52" fill="#e5e7eb" stroke="#374151" strokeWidth="1.5"/>
        <text x="459" y="86" textAnchor="middle" fontSize="8" fill="#6b7280">用具室</text>

        <rect x="8" y="130" width="88" height="110" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="52" y="178" textAnchor="middle" fontSize="8" fill="#374151">神殿家族</text>
        <text x="52" y="192" textAnchor="middle" fontSize="8" fill="#374151">歴史センター</text>

        <rect x="248" y="108" width="100" height="142" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="298" y="176" textAnchor="middle" fontSize="9" fill="#374151">男性</text>
        <text x="298" y="190" textAnchor="middle" fontSize="9" fill="#374151">お手洗い</text>

        <rect x="430" y="108" width="58" height="142" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="459" y="176" textAnchor="middle" fontSize="8" fill="#374151">女性</text>
        <text x="459" y="190" textAnchor="middle" fontSize="8" fill="#374151">お手洗い</text>

        {/* 予約可能部屋 */}
        <Room id="109" x={168} y={8} w={80} h={100} label="109"/>
        <Room id="101" x={488} y={8} w={70} h={100} label="101"/>
        <Room id="102" x={558} y={8} w={70} h={100} label="102"/>
        <Room id="103" x={628} y={8} w={64} h={200} label="103"/>
        <Room id="108" x={96} y={108} w={72} h={142} label="108"/>
        <Room id="107" x={168} y={108} w={80} h={142} label="107"/>
        <Room id="106" x={348} y={108} w={82} h={142} label="106" sub="バプテスマフォント"/>
        <Room id="105" x={488} y={108} w={70} h={142} label="105"/>
        <Room id="104" x={558} y={108} w={70} h={142} label="104"/>

        {/* 凡例 */}
        <rect x="8" y="258" width="10" height="10" fill="#dbeafe" stroke="#9ca3af" strokeWidth="0.5"/>
        <text x="22" y="267" fontSize="9" fill="#374151">予約可能</text>
        <rect x="80" y="258" width="10" height="10" fill="#fed7aa" stroke="#9ca3af" strokeWidth="0.5"/>
        <text x="94" y="267" fontSize="9" fill="#374151">予約あり</text>
        <rect x="158" y="258" width="10" height="10" fill="#fca5a5" stroke="#9ca3af" strokeWidth="0.5"/>
        <text x="172" y="267" fontSize="9" fill="#374151">予約済（時間帯重複）</text>
        <rect x="310" y="258" width="10" height="10" fill="#d1d5db" stroke="#9ca3af" strokeWidth="0.5"/>
        <text x="324" y="267" fontSize="9" fill="#374151">予約不可</text>
      </svg>
    </div>
  )
}
