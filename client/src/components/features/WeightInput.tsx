interface WeightInputProps {
  value: string
  onChange: (value: string) => void
  error: string | null
  disabled?: boolean
}

export function WeightInput({ value, onChange, error, disabled }: WeightInputProps) {
  return (
    <div>
      <label htmlFor="weight-input" className="block text-sm font-medium text-gray-700">
        体重（kg）
      </label>
      <input
        id="weight-input"
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="例: 3.45"
        data-testid="weight-input"
        aria-describedby={error ? 'weight-error' : undefined}
        className={`mt-1 block w-full rounded-lg border px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-400 focus:ring-red-300'
            : 'border-gray-300 focus:ring-blue-300'
        } disabled:bg-gray-100`}
      />
      {error && (
        <p id="weight-error" role="alert" data-testid="weight-error" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
