import { useEffect, useState } from "react";

const ONE_MINUTE = 60 * 1000

// 페이지를 열어둔 동안에도 지난 시간이 반영되게 1분마다 갱신
export const useNow = () => {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), ONE_MINUTE)
    return () => clearInterval(timer)
  }, [])

  return now
}
