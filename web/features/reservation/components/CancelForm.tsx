export default function CancelForm() {
  return (
    <form className="card">
      <h2>예약 취소</h2>
      <p className="summary">
        <strong>A룸</strong>
        <span>12월 27일 10:00~12:00</span>
      </p>
      <label>
        예약자 이름
        <input autoComplete="name" maxLength={20} required />
      </label>
      <label>
        전화번호
        <input type="tel" autoComplete="tel" placeholder="010-1234-5678" required />
      </label>
      <p className="message success" role="status">예약을 취소했어요</p>
      <button type="submit" className="danger">예약 취소하기</button>
    </form>
  );
}
