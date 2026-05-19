'use client'

type Props = {
  selectedRoomId: string | null
  reservedRoomIds: string[]
  onRoomClick: (roomId: string) => void
}

const RESERVABLE = ['101','102','103','104','105','106','107','108','109']

export default function FloorPlan1F({ selectedRoomId, reservedRoomIds, onRoomClick }: Props) {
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
      <div className="text-xs font-bold text-gray-400 mb-1 px-1">1F</div>
      <svg viewBox="0 0 700 310" className="w-full max-w-2xl border border-gray-200 rounded-lg bg-white">

        {/* ── Top row  (y=8, h=100) ── */}
        {/* ビショップ室 */}
        <rect x="8" y="8" width="88" height="100" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="52" y="53" textAnchor="middle" fontSize="8.5" fill="#374151" fontWeight="600">ビショップ室</text>

        {/* 書記室 */}
        <rect x="96" y="8" width="72" height="60" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="132" y="42" textAnchor="middle" fontSize="9" fill="#374151">書記室</text>

        {/* 109 */}
        <rect x="168" y="8" width="80" height="100" fill={fill('109')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('109')}/>
        <text x="208" y="63" textAnchor="middle" fontSize="14" fill={textColor('109')} fontWeight="700">109</text>

        {/* 階段エリア */}
        <rect x="248" y="8" width="100" height="100" fill="#f3f4f6" stroke="#374151" strokeWidth="1.5"/>
        <text x="298" y="28" textAnchor="middle" fontSize="9" fill="#9ca3af">階段</text>
        <rect x="254" y="34" width="40" height="28" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1"/>
        <text x="274" y="52" textAnchor="middle" fontSize="7" fill="#6b7280">用具室</text>
        <rect x="298" y="34" width="44" height="28" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1"/>
        <text x="320" y="52" textAnchor="middle" fontSize="7" fill="#6b7280">EV</text>

        {/* 玄関ホール */}
        <rect x="348" y="8" width="82" height="100" fill="#f9fafb" stroke="#374151" strokeWidth="1.5"/>
        <text x="389" y="52" textAnchor="middle" fontSize="9" fill="#374151">玄関</text>
        <text x="389" y="65" textAnchor="middle" fontSize="9" fill="#374151">ホール</text>

        {/* クローク */}
        <rect x="430" y="8" width="58" height="48" fill="#e5e7eb" stroke="#374151" strokeWidth="1.5"/>
        <text x="459" y="36" textAnchor="middle" fontSize="8" fill="#6b7280">クローク</text>
        {/* 用具室 */}
        <rect x="430" y="56" width="58" height="52" fill="#e5e7eb" stroke="#374151" strokeWidth="1.5"/>
        <text x="459" y="86" textAnchor="middle" fontSize="8" fill="#6b7280">用具室</text>

        {/* 101 */}
        <rect x="488" y="8" width="70" height="100" fill={fill('101')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('101')}/>
        <text x="523" y="63" textAnchor="middle" fontSize="14" fill={textColor('101')} fontWeight="700">101</text>

        {/* 102 */}
        <rect x="558" y="8" width="70" height="100" fill={fill('102')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('102')}/>
        <text x="593" y="63" textAnchor="middle" fontSize="14" fill={textColor('102')} fontWeight="700">102</text>

        {/* 103 – tall, spans both rows */}
        <rect x="628" y="8" width="64" height="200" fill={fill('103')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('103')}/>
        <text x="660" y="113" textAnchor="middle" fontSize="14" fill={textColor('103')} fontWeight="700">103</text>

        {/* ── Bottom row  (y=130, h=140) ── */}
        {/* 神殿家族歴史センター */}
        <rect x="8" y="130" width="88" height="110" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="52" y="178" textAnchor="middle" fontSize="8" fill="#374151">神殿家族</text>
        <text x="52" y="192" textAnchor="middle" fontSize="8" fill="#374151">歴史センター</text>

        {/* 108 */}
        <rect x="96" y="108" width="72" height="142" fill={fill('108')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('108')}/>
        <text x="132" y="183" textAnchor="middle" fontSize="14" fill={textColor('108')} fontWeight="700">108</text>

        {/* 107 */}
        <rect x="168" y="108" width="80" height="142" fill={fill('107')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('107')}/>
        <text x="208" y="183" textAnchor="middle" fontSize="14" fill={textColor('107')} fontWeight="700">107</text>

        {/* 男性お手洗い */}
        <rect x="248" y="108" width="100" height="142" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="298" y="176" textAnchor="middle" fontSize="9" fill="#374151">男性</text>
        <text x="298" y="190" textAnchor="middle" fontSize="9" fill="#374151">お手洗い</text>

        {/* 106 バプテスマフォント */}
        <rect x="348" y="108" width="82" height="142" fill={fill('106')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('106')}/>
        <text x="389" y="175" textAnchor="middle" fontSize="11" fill={textColor('106')} fontWeight="700">106</text>
        <text x="389" y="190" textAnchor="middle" fontSize="8" fill={textColor('106')}>バプテスマ</text>
        <text x="389" y="202" textAnchor="middle" fontSize="8" fill={textColor('106')}>フォント</text>

        {/* 女性お手洗い */}
        <rect x="430" y="108" width="58" height="142" fill="#d1d5db" stroke="#374151" strokeWidth="1.5"/>
        <text x="459" y="176" textAnchor="middle" fontSize="8" fill="#374151">女性</text>
        <text x="459" y="190" textAnchor="middle" fontSize="8" fill="#374151">お手洗い</text>

        {/* 105 */}
        <rect x="488" y="108" width="70" height="142" fill={fill('105')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('105')}/>
        <text x="523" y="183" textAnchor="middle" fontSize="14" fill={textColor('105')} fontWeight="700">105</text>

        {/* 104 */}
        <rect x="558" y="108" width="70" height="142" fill={fill('104')} stroke="#374151" strokeWidth="1.5"
          style={{cursor:'pointer'}} onClick={() => onRoomClick('104')}/>
        <text x="593" y="183" textAnchor="middle" fontSize="14" fill={textColor('104')} fontWeight="700">104</text>

        {/* Legend */}
        <rect x="12" y="268" width="12" height="10" fill="#dbeafe" stroke="#374151" strokeWidth="0.5"/>
        <text x="28" y="277" fontSize="8" fill="#374151">予約可能</text>
        <rect x="85" y="268" width="12" height="10" fill="#fca5a5" stroke="#374151" strokeWidth="0.5"/>
        <text x="101" y="277" fontSize="8" fill="#374151">予約済</text>
        <rect x="148" y="268" width="12" height="10" fill="#1e40af" stroke="#374151" strokeWidth="0.5"/>
        <text x="164" y="277" fontSize="8" fill="#374151">選択中</text>
        <rect x="208" y="268" width="12" height="10" fill="#d1d5db" stroke="#374151" strokeWidth="0.5"/>
        <text x="224" y="277" fontSize="8" fill="#374151">予約不可</text>
      </svg>
    </div>
  )
}
