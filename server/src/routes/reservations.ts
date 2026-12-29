import { FastifyInstance } from "fastify";
import { pool } from "../db.js";

export async function reservationRoutes(app: FastifyInstance) {
    app.get<{ Querystring: { date: string } }>('/reservations', async (request) => {
        const { date } = request.query;
        const { rows } = await pool.query(
            `
           SELECT * 
           FROM reservations
           WHERE reservation_date = $1
            AND is_cancel = false
           ORDER BY room_id, start_time;
            `,
            [date],
        );
        return rows;
    });


    app.post<{ Body: ReservationBody }>('/reservations', async (request, reply) => {
        const { room_id, reservation_date, start_time, end_time, party_size, name, phone_number } = request.body;

        //시간 설정 오류
        if (end_time <= start_time) {
            return reply.code(400).send({ message: '종료 시간은 시작 시간보다 늦어야 해요' })
        }

        //방 오류 
        const { rows: rooms } = await pool.query('SELECT * FROM rooms WHERE id = $1', [room_id])
        const room = rooms[0]
        if (!room) {
            return reply.code(404).send({ message: '없는 방이에요' })
        }

        //수용 인원 오류 
        if (party_size > room.capacity) {
            return reply.code(400).send({ message: `최대 ${room.capacity}명까지 가능해요.` })
        }

        //겹침
        const { rows: overlaps } = await pool.query(`
            SELECT * 
            FROM reservations
            WHERE room_id = $1
                AND reservation_date = $2
                AND is_cancel = false
                AND end_time > $3
                AND start_time < $4
            
            `, [room_id, reservation_date, start_time, end_time])


        if (overlaps.length > 0) {
            return reply.code(409).send({ message: '이미 예약된 시간이에요.' })
        }

        //운영 시간 
        if (start_time < '09:00' || end_time > '22:00') {
            return reply.code(400).send({ message: '09:00~22:00에만 예약할 수 있어요' });
        }

        if (!start_time.endsWith(':00') || !end_time.endsWith(':00')) {
            return reply.code(400).send({ message: '1시간 단위로 예약해주세요' });
        }

        //사용자 : 없으면 만들고 있으면 기존 id 가져오기
        const { rows: users } = await pool.query(
            `
            INSERT INTO users (name, phone_number) VALUES ($1, $2)
                ON CONFLICT (phone_number) 
                DO UPDATE SET phone_number = EXCLUDED.phone_number
                RETURNING id
            `
            , [name, phone_number.replaceAll('-', '')])


        const { rows } = await pool.query(
            `INSERT INTO reservations (room_id, user_id, reservation_date, start_time, end_time, party_size)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
            [room_id, users[0].id, reservation_date, start_time, end_time, party_size],
        )

        return reply.code(201).send(rows[0])
    })

    type CancelBody = { name: string, phone_number: string }

    app.patch<{ Params: { id: string }, Body: CancelBody }>('/reservations/:id/cancel', async (request, reply) => {
        const { id } = request.params;
        const { name, phone_number } = request.body

        const { rows } = await pool.query(`
            SELECT reservations.is_cancel, users.name, users.phone_number
            FROM reservations
            JOIN users ON reservations.user_id = users.id
            WHERE reservations.id = $1
            `, [id]);

        const reservation = rows[0]

        if (!reservation) {
            return reply.code(404).send({ message: '없는 예약이에요' })
        }

        if (reservation.name !== name || reservation.phone_number !== phone_number.replaceAll('-', '')) {
            return reply.code(403).send({ message: '예약자 정보가 일치하지 않아요' });
        }

        if (reservation.is_cancel) {
            return reply.code(409).send({ message: '이미 취소된 예약이에요' })
        }

        await pool.query('UPDATE reservations SET is_cancel = true WHERE id = $1', [id])
        return { message: '예약을 취소했어요' }
    })
}

type ReservationBody = {
    room_id: number;
    reservation_date: string;
    start_time: string;
    end_time: string;
    party_size: number;
    name: string;
    phone_number: string
}


