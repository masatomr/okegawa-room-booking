'use client'

type Props = {
  selectedRoomId: string | null
  reservedRoomIds: string[]
  onRoomClick: (roomId: string) => void
}

const RESERVABLE = ['201','202','kitchen','chapel']

export default function FloorPlan2F({ selectedRoomId, reservedRoomIds, onRoomClick }: Props) {
  function fill(id: string) {
    if (!RESERVABLE.includes(id)) return '#e5e7eb'
    if (id === selectedRoomId) return '#1e40af'
    if (reservedRoomIds.includes(id)) return '#fca5a5'
    return '#dbeafe'
  }
  function textColor(id: string) {
    return id === selectedRoomId ? 'white' : '#1e3a5f'
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="text-xs font-bold text-gray-400 mb-1 px-1">2F</div>
      <svg viewBox="0 0 700 280" className="w-full max-w-2xl border border-gray-200 rounded-lg bg-white">

        {/* 201 */}
        <rect x="8" y="8" width="160" height="120" fill={fill('201')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('201')}/>
        <text x="88" y="72" textAnchor="middle" fontSize="18" fill={textColor('201')} fontWeight="700">201</text>

        {/* 階段エリア */}
        <rect x="168" y="8" width="90" height="120" fill="#f3f4f6" stroke="#374151" strokeWidth="1.5"/>
        <text x="213" y="35" textAnchor="middle" fontSize="9" fill="#9ca3af">階段</text>
        <rect x="196" y="44" width="56" height="28" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1"/>
        <text x="224" y="62" textAnchor="middle" fontSize="7.5" fill="#6b7280">エレベーター</text>

        {/* パーテーション1 */}
        <rect x="258" y="8" width="120" height="120" fill="#f0f9ff" stroke="#374151" strokeWidth="1.5" strokeDasharray="6,3"/>
        <text x="318" y="72" textAnchor="middle" fontSize="10" fill="#6b7280">パーテーション1</text>

        {/* 礼拝堂 – big right */}
        <rect x="378" y="8" width="314" height="262" fill={fill('chapel')} stroke="#374151" strokeWidth="2"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('chapel')}/>
        <text x="535" y="140" textAnchor="middle" fontSize="22" fill={textColor('chapel')} fontWeight="700">礼拝堂</text>

        {/* 202 */}
        <rect x="8" y="160" width="100" height="110" fill={fill('202')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('202')}/>
        <text x="58" y="218" textAnchor="middle" fontSize="16" fill={textColor('202')} fontWeight="700">202</text>

        {/* 多目的トイレ */}
        <rect x="108" y="160" width="58" height="60" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="137" y="185" textAnchor="middle" fontSize="8" fill="#374151">多目的</text>
        <text x="137" y="198" textAnchor="middle" fontSize="8" fill="#374151">トイレ</text>

        {/* 授乳室 */}
        <rect x="108" y="220" width="58" height="50" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="137" y="249" textAnchor="middle" fontSize="8" fill="#374151">授乳室</text>

        {/* キッチン（台所） */}
        <rect x="166" y="160" width="90" height="110" fill={fill('kitchen')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('kitchen')}/>
        <text x="211" y="210" textAnchor="middle" fontSize="11" fill={textColor('kitchen')} fontWeight="700">台所</text>
        <text x="211" y="226" textAnchor="middle" fontSize="9" fill={textColor('kitchen')}>(キッチン)</text>

        {/* パーテーション2 */}
        <rect x="256" y="160" width="122" height="110" fill="#f0f9ff" stroke="#374151" strokeWidth="1.5" strokeDasharray="6,3"/>
        <text x="317" y="218" textAnchor="middle" fontSize="10" fill="#6b7280">パーテーション2</text>

        {/* Legend */}
        <rect x="12" y="248" width="12" height="10" fill="#dbeafe" stroke="#374151" strokeWidth="0.5"/>
        <text x="28" y="257" fontSize="8" fill="#374151">予約可能</text>
        <rect x="85" y="248" width="12" height="10" fill="#fca5a5" stroke="#374151" strokeWidth="0.5"/>
        <text x="101" y="257" fontSize="8" fill="#374151">予約済</text>
        <rect x="148" y="248" width="12" height="10" fill="#1e40af" stroke="#374151" strokeWidth="0.5"/>
        <text x="164" y="257" fontSize="8" fill="#374151">選択中</text>
      </svg>
    </div>
  )
}
