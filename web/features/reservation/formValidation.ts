export type ReservationFormValues = { name: string, phone_number: string }

export type FormErrors = { name?: string, phone_number?: string }

const NAME_PATTERN = /^[가-힣a-zA-Z]+( [가-힣a-zA-Z]+)*$/
const PHONE_PATTERN = /^010-?\d{4}-?\d{4}$/

const getNameError = (name: string): string | undefined => {
  if (name === '') return '이름을 입력해주세요'
  if (name.length < 2 || !NAME_PATTERN.test(name)) return '이름은 한글이나 영문으로 2자 이상 입력해주세요'
}

const getPhoneNumberError = (phoneNumber: string): string | undefined => {
  if (phoneNumber === '') return '전화번호를 입력해주세요'
  if (!PHONE_PATTERN.test(phoneNumber)) return '전화번호는 010-1234-5678 형식으로 입력해주세요'
}

export const getFormErrors = ({ name, phone_number }: ReservationFormValues): FormErrors => {
  return { name: getNameError(name), phone_number: getPhoneNumberError(phone_number) }
}
