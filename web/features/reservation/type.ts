export type Room = {
    id: number;
    name: string;
    capacity: number
}

export type Reservation = {
    id: number;
    room_id: number;
    start_time: string;
    end_time: string;
};

