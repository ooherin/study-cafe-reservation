export type Room = {
    id: number;
    name: string;
    capacity: number
}

export type Reservation = {
    id: number;
    room_id: number;
    start_time: string; // "10:00:00"
    end_time: string;
};

// data는 success일 때만, reason은 error일 때만 꺼낼 수 있음
export type FetchState<T> =
    | { status: 'loading' }
    | { status: 'error'; reason: string }
    | { status: 'success'; data: T };
