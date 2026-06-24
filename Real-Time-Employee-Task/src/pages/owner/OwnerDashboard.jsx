import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  logoutOwnerApi,
} from "../../services/ownerApi";
import EmployeeForm from "../../components/EmployeeForm";
import ChatBox from "../../components/ChatBox";
import ConfirmModal from "../../components/ConfirmModal";
import TaskForm from "../../components/TaskForm";
import ScheduleForm from "../../components/ScheduleForm";
import { setOwnerAccessToken } from "../../services/axiosClient";
import EmployeeTasksModal from "../../components/EmployeeTaskModal";
export default function OwnerDashboard() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [chatTarget, setChatTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [scheduleTarget, setScheduleTarget] = useState(null);
  const [taskTarget, setTaskTarget] = useState(null);
  const [taskViewTarget, setTaskViewTarget] = useState(null);
  const navigate = useNavigate();

  const fetchEmployees = async () => {
    try {
      const { data } = await getEmployees();
      setEmployees(data);
    } catch (err) {
      console.error("Failed to fetch employees:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const loadEmployees = async () => {
      setLoading(true);
      try {
        const { data } = await getEmployees();
        if (!cancelled) setEmployees(data);
      } catch (err) {
        console.error("Failed to fetch employees:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadEmployees();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(deleteTarget.id);
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) {
      console.error("Failed to delete employee:", err);
    } finally {
      setDeleting(false);
    }
  };

  const handleSaved = async (formData) => {
    try {
      if (editTarget) {
        await updateEmployee(editTarget.id, formData);
      } else {
        await createEmployee(formData);
      }
      setShowForm(false);
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  const handleLogout = async () => {
    await logoutOwnerApi();
    setOwnerAccessToken(null);
    navigate("/owner/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Loading...
      </div>
    );
  }

  const analysInfo = [
    {
      label: "Total Employees",
      value: employees.length,
      color: "text-indigo-600",
    },
    {
      label: "Departments",
      value: [...new Set(employees.map((e) => e.department))].length,
      color: "text-green-600",
    },
    {
      label: "Active Chats",
      value: chatTarget ? 1 : 0,
      color: "text-orange-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-sm">OD</span>
          </div>
          <span className="font-semibold text-gray-900">Owner Dashboard</span>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          Logout
        </button>
      </header>

      <div className="mx-auto p-6 flex gap-6">
        <div className="flex-1">
          <div className="grid grid-cols-3 gap-4 mb-6">
            {analysInfo.map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-5 shadow-sm border"
              >
                <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
                <p className={`text-3xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
            <div className="flex justify-between items-center px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-900">Employees</h2>
              <button
                onClick={() => {
                  setEditTarget(null);
                  setShowForm(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-xl transition"
              >
                + Add Employee
              </button>
            </div>

            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left">Email</th>
                  <th className="px-6 py-3 text-left">Phone</th>
                  <th className="px-6 py-3 text-left">Department</th>
                  <th className="px-6 py-3 text-left">Role</th>
                  <th className="px-6 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold text-xs">
                          {emp.name.charAt(0)}
                        </div>
                        <span className="font-medium text-gray-900">
                          {emp.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{emp.email}</td>
                    <td className="px-6 py-4 text-gray-500">{emp.phone}</td>
                    <td className="px-6 py-4">
                      <span className="bg-indigo-50 text-indigo-600 text-xs px-3 py-1 rounded-full font-medium">
                        {emp.department}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-indigo-50 text-indigo-600 text-xs px-3 py-1 rounded-full font-medium">
                        {emp.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setEditTarget(emp);
                            setShowForm(true);
                          }}
                          className="text-indigo-600 hover:underline text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteTarget(emp)}
                          className="text-red-500 hover:underline text-sm"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => setChatTarget(emp)}
                          className="text-green-600 hover:underline text-sm"
                        >
                          Chat
                        </button>
                        <button
                          onClick={() => setTaskTarget(emp)}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Assign Task
                        </button>
                        <button
                          onClick={() => setTaskViewTarget(emp)}
                          className="text-indigo-600 hover:underline text-sm"
                        >
                          Tasks
                        </button>
                        <button
                          onClick={() => setScheduleTarget(emp)}
                          className="text-purple-600 hover:underline text-sm"
                        >
                          Schedule
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {employees.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-gray-400"
                    >
                      No employees yet. Add one to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {chatTarget && (
          <div className="w-80 shrink-0">
            <ChatBox
              employee={chatTarget}
              senderRole="owner"
              onClose={() => setChatTarget(null)}
            />
          </div>
        )}
      </div>

      {taskTarget && (
        <TaskForm
          employee={taskTarget}
          onClose={() => setTaskTarget(null)}
          onCreated={() => setTaskTarget(null)}
        />
      )}
      {showForm && (
        <EmployeeForm
          initial={editTarget}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Employee"
          message={`Are you sure you want to delete ${deleteTarget.name}? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
      {scheduleTarget && (
        <ScheduleForm
          employee={scheduleTarget}
          onClose={() => setScheduleTarget(null)}
          onSaved={() => {
            setScheduleTarget(null);
            fetchEmployees();
          }}
        />
      )}
      {taskViewTarget && (
        <EmployeeTasksModal
          employee={taskViewTarget}
          onClose={() => setTaskViewTarget(null)}
        />
      )}
    </div>
  );
}
