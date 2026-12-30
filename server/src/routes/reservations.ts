import { FastifyInstance } from "fastify";
import { DatabaseError } from "pg";
import { pool } from "../db.js";
import { getReservationError, isValidDate, ReservationBody, toTime } from "../reservationValidation.js";

// reservations_no_overlap 제약에 걸렸을 때의 PostgreSQL 에러 코드
const EXCLUSION_VIOLATION = '23P01'

export async function reservationRoutes(app: FastifyInstance) {
    app.get<{ Querystring: { date: string } }>('/reservations', async (request, reply) => {
        const { date } = request.query;
        if (!isValidDate(date)) {
            return reply.code(400).send({ message: '날짜를 확인해주세요' })
        }

        // 누구나 볼 수 있는 응답이라 예약자 정보는 제외
        const { rows } = await pool.query(
            `
           SELECT id, room_id, start_time, end_time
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
        const errorMessage = getReservationError(request.body, new Date())
        if (errorMessage != null) {
            return reply.code(400).send({ message: errorMessage })
        }

        const { room_id, reservation_date, hours, party_size, name, phone_number } = request.body;
        const start_time = toTime(hours[0])
        const end_time = toTime(hours[0] + hours.length) // 한 칸이 1시간이라 마지막 칸 + 1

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

        //사용자가 없으면 만들고 예약 저장. 한 쿼리라서 예약이 실패하면 사용자도 저장되지 않음
        try {
            const { rows } = await pool.query(
                `
                WITH reserver AS (
                    INSERT INTO users (name, phone_number) VALUES ($1, $2)
                    ON CONFLICT (phone_number)
                    DO UPDATE SET phone_number = EXCLUDED.phone_number
                    RETURNING id
                )
                INSERT INTO reservations
                    (user_id, reserver_name, room_id, reservation_date, start_time, end_time, party_size)
                SELECT id, $1, $3::int, $4::date, $5::time, $6::time, $7::int
                FROM reserver
                RETURNING *
                `,
                [name, phone_number.replaceAll('-', ''), room_id, reservation_date, start_time, end_time, party_size],
            )

            return reply.code(201).send(rows[0])
        } catch (error) {
            //겹침 : 동시에 요청해도 DB 제약이 하나만 통과시킴
            if (error instanceof DatabaseError && error.code === EXCLUSION_VIOLATION) {
                return reply.code(409).send({ message: '이미 예약된 시간이에요.' })
            }
            throw error
        }
    })

    type CancelBody = { name: string, phone_number: string }

    app.patch<{ Params: { id: string }, Body: CancelBody }>('/reservations/:id/cancel', async (request, reply) => {
        const { id } = request.params;
        const { name, phone_number } = request.body

        const { rows } = await pool.query(`
            SELECT reservations.is_cancel, reservations.reserver_name, users.phone_number
            FROM reservations
            JOIN users ON reservations.user_id = users.id
            WHERE reservations.id = $1
            `, [id]);

        const reservation = rows[0]

        if (!reservation) {
            return reply.code(404).send({ message: '없는 예약이에요' })
        }

        if (reservation.reserver_name !== name || reservation.phone_number !== phone_number.replaceAll('-', '')) {
            return reply.code(403).send({ message: '예약자 정보가 일치하지 않아요' });
        }

        if (reservation.is_cancel) {
            return reply.code(409).send({ message: '이미 취소된 예약이에요' })
        }

        await pool.query('UPDATE reservations SET is_cancel = true WHERE id = $1', [id])
        return { message: '예약을 취소했어요' }
    })
}
