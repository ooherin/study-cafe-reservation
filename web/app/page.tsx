import CancelForm from '@/components/CancelForm';
import DatePicker from '@/components/DatePicker';
import ReservationForm from '@/components/ReservationForm';
import Timetable from '@/components/Timetable';

export default function HomePage() {
  return (
    <main>
      <header className="page-header">
        <h1>스터디카페 예약</h1>
        <DatePicker />
      </header>

      <div className="layout">
        <Timetable />
        <div className="side">
          <ReservationForm />
          <CancelForm />
        </div>
      </div>
    </main>
  );
}
