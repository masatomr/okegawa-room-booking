export type Room = {
  id: string
  name: string
  floor: number
  is_reservable: boolean
}

export type Reservation = {
  id: string
  room_id: string
  date: string
  start_time: string
  end_time: string
  reserver_name: string
  organization: string
  created_at: string
}
