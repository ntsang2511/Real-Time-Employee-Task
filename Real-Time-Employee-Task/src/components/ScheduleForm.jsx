import { useState } from 'react'
import { setEmployeeSchedule } from '../services/ownerApi'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const buildInitialSchedule = (existing) => {
  const result = {}
  DAYS.forEach((day) => {
    result[day] = existing?.[day] || { active: false, startTime: '09:00', endTime: '18:00' }
  })
  return result
}
export default function ScheduleForm({ employee, onClose, onSaved }) {
  const [schedule, setSchedule] = useState(buildInitialSchedule(employee.schedule))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const toggleDay = (day) => {
    setSchedule({
      ...schedule,
      [day]: { ...schedule[day], active: !schedule[day].active },
    })
  }

  const updateTime = (day, field, value) => {
    setSchedule({
      ...schedule,
      [day]: { ...schedule[day], [field]: value },
    })
  }
  const handleSubmit = async () => {
    setError('')
    const activeDays = Object.values(schedule).filter((d) => d.active)
    if (activeDays.length === 0) return setError('Please select at least one work day')

    for (const [day, value] of Object.entries(schedule)) {
      if (value.active && value.startTime >= value.endTime) {
        return setError(`Start time must be before end time on ${day}`)
      }
    }

    setLoading(true)
    try {
      await setEmployeeSchedule(employee.id, schedule)
      onSaved()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save schedule')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Set Work Schedule</h2>
        <p className="text-sm text-gray-500 mb-5">For {employee.name}</p>

        <div className="space-y-3">
          {DAYS.map((day) => (
            <div
              key={day}
              className={`border rounded-xl p-3 transition ${schedule[day].active ? 'border-indigo-300 bg-indigo-50/30' : 'border-gray-200'}`}
            >
              <div className="flex items-center justify-between mb-2">
                <button
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition w-20
                    ${schedule[day].active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {day}
                </button>

                {schedule[day].active && (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={schedule[day].startTime}
                      onChange={(e) => updateTime(day, 'startTime', e.target.value)}
                      className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <span className="text-gray-400 text-sm">-</span>
                    <input
                      type="time"
                      value={schedule[day].endTime}
                      onChange={(e) => updateTime(day, 'endTime', e.target.value)}
                      className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Schedule'}
          </button>
          <button onClick={onClose} className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-600 py-2.5 rounded-xl text-sm transition">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}