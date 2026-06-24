import { useState, useEffect } from 'react'
import { getEmployeeTasksById } from '../services/ownerApi'
import socket from '../services/socket'

export default function EmployeeTasksModal({ employee, onClose }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data } = await getEmployeeTasksById(employee.id)
      setTasks(data.data)
      setLoading(false)
    }
    load()
    socket.emit("join_owner_tasks_room", employee.id)
    socket.on("task_updated_by_employee", ({ taskId, status }) => {
      setTasks(prev => prev.map(t =>
        t.id === taskId ? { ...t, status, completedAt: Date.now() } : t
      ))
    })
    return () => {
      socket.emit("leave_owner_tasks_room", employee.id)
      socket.off("task_updated_by_employee")
    }
  }, [employee.id])

  const pending = tasks.filter(t => t.status === 'pending')
  const done = tasks.filter(t => t.status === 'done')

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{employee.name}'s Tasks</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {done.length} done · {pending.length} pending
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        {loading ? (
          <p className="text-center text-gray-400 py-8">Loading...</p>
        ) : tasks.length === 0 ? (
          <p className="text-center text-gray-400 py-8">No tasks assigned yet</p>
        ) : (
          <div className="space-y-2">
            {tasks.map(task => (
              <div key={task.id} className="flex items-start gap-3 p-3 rounded-xl border">
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${task.status === 'done' ? 'bg-green-400' : 'bg-orange-400'}`} />
                <div className="flex-1">
                  <p className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                    {task.title}
                  </p>
                  <p className="text-xs text-gray-400">{task.description}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                  ${task.status === 'done' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}