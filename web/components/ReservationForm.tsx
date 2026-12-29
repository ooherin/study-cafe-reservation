export default function ReservationForm() {
  return (
    <form className="card">
      <h2>예약하기</h2>
      <p className="summary">
        <strong>B룸</strong>
        <span>12월 27일 14:00~16:00</span>
      </p>
      <label>
        인원
        <input type="number" min={1} max={6} defaultValue={2} required />
      </label>
      <label>
        이름
        <input autoComplete="name" maxLength={20} required />
      </label>
      <label>
        전화번호
        <input type="tel" autoComplete="tel" placeholder="010-1234-5678" required />
      </label>
      <p className="message error" role="alert">이미 예약된 시간이에요.</p>
      <button type="submit">예약하기</button>
    </form>
  );
}
