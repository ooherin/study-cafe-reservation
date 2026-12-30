type Props = { date: string, min: string, onChange: (date: string) => void }

export default function DatePicker({ date, min, onChange }: Props) {
  return (
    <label className="date-field">
      날짜
      <input
        type="date"
        value={date}
        min={min}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value) // 날짜를 지우면 빈 값이 오므로 무시
        }}
      />
    </label>
  );
}
