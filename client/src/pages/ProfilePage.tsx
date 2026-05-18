import { useEffect, useState } from 'react'
import { useProfileStore } from '../stores/useProfileStore'
import { validateProfile } from '../utils/validators'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

export function ProfilePage() {
  const profile = useProfileStore((s) => s.profile)
  const isLoading = useProfileStore((s) => s.isLoading)
  const fetchProfile = useProfileStore((s) => s.fetchProfile)
  const saveProfile = useProfileStore((s) => s.saveProfile)

  const [name, setName] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  useEffect(() => {
    if (profile) {
      setName(profile.name)
      setBirthDate(profile.birthDate ?? '')
    }
  }, [profile])

  const handleSubmit = async () => {
    if (isSubmitting) return
    const validationErrors = validateProfile({ name, birthDate: birthDate || undefined })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    setIsSubmitting(true)
    try {
      await saveProfile({ name, birthDate: birthDate || undefined })
      setErrors({})
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="px-4 py-6">
      <h1 className="mb-6 text-xl font-bold text-gray-800">プロファイル編集</h1>

      <div className="space-y-5">
        <div>
          <label htmlFor="profile-name" className="block text-sm font-medium text-gray-700">
            名前
          </label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setErrors((prev) => ({ ...prev, name: '' })) }}
            placeholder="おはぎ"
            maxLength={50}
            data-testid="profile-name"
            aria-describedby={errors.name ? 'name-error' : undefined}
            className={`mt-1 block w-full rounded-lg border px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 ${
              errors.name ? 'border-red-400 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
            }`}
          />
          {errors.name && (
            <p id="name-error" role="alert" data-testid="name-error" className="mt-1 text-sm text-red-600">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="profile-birthdate" className="block text-sm font-medium text-gray-700">
            誕生日（任意）
          </label>
          <input
            id="profile-birthdate"
            type="date"
            value={birthDate}
            onChange={(e) => { setBirthDate(e.target.value); setErrors((prev) => ({ ...prev, birthDate: '' })) }}
            data-testid="profile-birthdate"
            aria-describedby={errors.birthDate ? 'birthdate-error' : undefined}
            className={`mt-1 block w-full rounded-lg border px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 ${
              errors.birthDate ? 'border-red-400 focus:ring-red-300' : 'border-gray-300 focus:ring-blue-300'
            }`}
          />
          {errors.birthDate && (
            <p id="birthdate-error" role="alert" data-testid="birthdate-error" className="mt-1 text-sm text-red-600">
              {errors.birthDate}
            </p>
          )}
        </div>

        <p className="text-xs text-gray-400">
          データはこのブラウザのみに保存されます。
        </p>
      </div>

      <div className="mt-8">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          data-testid="profile-save-button"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {isSubmitting ? <LoadingSpinner size="sm" /> : null}
          {isSubmitting ? '保存中...' : '保存'}
        </button>
      </div>
    </div>
  )
}
