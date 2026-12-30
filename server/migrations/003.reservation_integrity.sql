BEGIN;

-- 예약할 때 입력한 이름을 예약마다 저장 (같은 전화번호로 다른 이름을 쓸 수 있음)
ALTER TABLE reservations ADD COLUMN reserver_name VARCHAR(20);

UPDATE reservations
SET reserver_name = users.name
FROM users
WHERE users.id = reservations.user_id;

ALTER TABLE reservations ALTER COLUMN reserver_name SET NOT NULL;

-- 같은 방의 시간이 겹치는 예약을 DB에서 막음 (취소된 예약은 제외)
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE reservations ADD CONSTRAINT reservations_no_overlap
EXCLUDE USING gist (
    room_id WITH =,
    tsrange(reservation_date + start_time, reservation_date + end_time) WITH &&
) WHERE (NOT is_cancel);

COMMIT;
