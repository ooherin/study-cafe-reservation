export type ReservationFormValues = { party_size: number, name: string, phone_number: string }

export type FormErrors = { name?: string, phone_number?: string }

const NAME_PATTERN = /^[가-힣a-zA-Z]+( [가-힣a-zA-Z]+)*$/ // 단어 사이 공백 한 칸은 허용
const PHONE_PATTERN = /^010-?\d{4}-?\d{4}$/ // 하이픈은 없어도 됨

const getNameError = (name: string): string | undefined => {
  if (name === '') return '이름을 입력해주세요'
  if (name.length < 2 || !NAME_PATTERN.test(name)) return '이름은 한글이나 영문으로 2자 이상 입력해주세요'
}

const getPhoneNumberError = (phoneNumber: string): string | undefined => {
  if (phoneNumber === '') return '전화번호를 입력해주세요'
  if (!PHONE_PATTERN.test(phoneNumber)) return '전화번호는 010-1234-5678 형식으로 입력해주세요'
}

// 문제가 있는 항목만 메시지를 담아 반환
export const getFormErrors = ({ name, phone_number }: ReservationFormValues): FormErrors => {
  return { name: getNameError(name), phone_number: getPhoneNumberError(phone_number) }
}
