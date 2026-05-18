export function validateWeight(value: unknown): string | null {
  if (value === null || value === undefined || value === '') {
    return '体重を入力してください'
  }
  const num = typeof value === 'number' ? value : parseFloat(String(value))
  if (isNaN(num)) {
    return '体重は数値で入力してください'
  }
  if (num <= 0) {
    return '体重は0より大きい値を入力してください'
  }
  if (num >= 99.0) {
    return '体重は99kg未満で入力してください'
  }
  return null
}

export function validateProfile(data: {
  name: string
  birthDate?: string
}): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!data.name || data.name.trim() === '') {
    errors.name = '名前を入力してください'
  } else if (data.name.length > 50) {
    errors.name = '名前は50文字以内で入力してください'
  }

  if (data.birthDate) {
    const birth = new Date(data.birthDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (birth > today) {
      errors.birthDate = '誕生日は今日以前の日付を入力してください'
    }
  }

  return errors
}
