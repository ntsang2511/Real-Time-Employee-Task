import { useEffect, useState } from "react";
import ChatBox from "../../components/ChatBox";
import {
  getMyTasks,
  markTaskDone,
} from "../../services/taskApi";
import {
  getProfile,
  logoutEmployee,
  updateProfile,
} from "../../services/employeeApi"
import socket from "../../services/socket";
import { useNavigate } from "react-router-dom";
import { setEmployeeAccessToken } from "../../services/axiosClient";
const PRIORITY_STYLES = {
  high: "bg-red-50 text-red-600",
  medium: "bg-yellow-50 text-yellow-600",
  low: "bg-green-50 text-green-600",
};

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState("tasks");
  const [showChat, setShowChat] = useState(false);
  const [profile, setProfile] = useState(null);
  const [editProfile, setEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const [loading, setLoading] = useState(true);
  const fetchTasks = async () => {
    try {
      const { data } = await getMyTasks();
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    }
  };
  useEffect(() => {
    let cancelled = false;
    const loadProfileDashBoard = async () => {
      setLoading(true);
      try {
        const [profileRes, tasksRes] = await Promise.all([
          getProfile(),
          getMyTasks(),
        ]);
        if (!cancelled) {
          setProfile(profileRes.data);
          setProfileForm(profileRes.data);
          setTasks(tasksRes.data);
        }
      } catch (err) {
        console.error("Failed to load dashboard:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadProfileDashBoard();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!profile?.id) return;
    socket.emit("join_employee_room", profile.id);
    socket.on("new_task", () => {
      fetchTasks();
    });
    socket.on("schedule_updated", (newSchedule) => {
      setProfile((prev) => ({ ...prev, schedule: newSchedule }));
    });

    socket.on('account_deleted', () => {
      localStorage.removeItem("employee_token")
      navigate("/employee/login?reason=deleted")
    })

    return () => {
      socket.off("new_task");
      socket.off("schedule_updated");
      socket.off('account_deleted')
    };
  }, [profile?.id]);

  const markDone = async (taskId) => {
    try {
      await markTaskDone(taskId);
      fetchTasks();
    } catch (err) {
      console.error("Failed to mark task done:", err);
    }
  };
  const handleSaveProfile = async () => {
    try {
      await updateProfile({
        name: profileForm.name,
        phone: profileForm.phone,
        email: profileForm.email,
      });
      setProfile(profileForm);
      setEditProfile(false);
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Loading...
      </div>
    );
  }

  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const doneTasks = tasks.filter((t) => t.status === "done");

  const handleLogout = async () => {
    await logoutEmployee()
    setEmployeeAccessToken(null)
    navigate("/employee/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <span className="font-semibold text-gray-900">Skipli</span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowChat(!showChat)}
            className={`flex items-center gap-2 text-sm px-4 py-2 rounded-xl border transition
              ${showChat ? "bg-indigo-600 text-white border-indigo-600" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            Chat with Manager
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold text-sm">
              {profile.name.charAt(0)}
            </div>
            <span className="text-sm font-medium text-gray-700">
              {profile.name}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="text-sm text-gray-400 hover:text-gray-600"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-6 flex gap-6">
        <div className="flex-1">
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              {
                label: "Total Tasks",
                value: tasks.length,
                color: "text-indigo-600",
              },
              {
                label: "Pending",
                value: pendingTasks.length,
                color: "text-orange-500",
              },
              {
                label: "Completed",
                value: doneTasks.length,
                color: "text-green-500",
              },
            ].map((stat) => (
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
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
            {["tasks", "profile"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition
                  ${activeTab === tab ? "bg-white shadow text-indigo-600" : "text-gray-500 hover:text-gray-700"}`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "tasks" && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                <div className="px-6 py-4 border-b flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-400 rounded-full" />
                  <h3 className="font-semibold text-gray-900 text-sm">
                    Pending ({pendingTasks.length})
                  </h3>
                </div>

                {pendingTasks.length === 0 ? (
                  <p className="px-6 py-8 text-center text-gray-400 text-sm">
                    All tasks completed!
                  </p>
                ) : (
                  <div className="divide-y">
                    {pendingTasks.map((task) => (
                      <div
                        key={task.id}
                        className="px-6 py-4 flex items-start justify-between gap-4 hover:bg-gray-50"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900 text-sm">
                              {task.title}
                            </span>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium}`}
                            >
                              {task.priority || "medium"}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400">
                            {task.description}
                          </p>
                        </div>
                        <button
                          onClick={() => markDone(task.id)}
                          className="shrink-0 bg-green-600 hover:bg-green-700 text-white text-xs px-4 py-2 rounded-xl transition"
                        >
                          Done
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {doneTasks.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                  <div className="px-6 py-4 border-b flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full" />
                    <h3 className="font-semibold text-gray-900 text-sm">
                      Completed ({doneTasks.length})
                    </h3>
                  </div>
                  <div className="divide-y">
                    {doneTasks.map((task) => (
                      <div
                        key={task.id}
                        className="px-6 py-4 flex items-start gap-4 hover:bg-gray-50 opacity-60"
                      >
                        <svg
                          className="w-5 h-5 text-green-500 shrink-0 mt-0.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <div>
                          <p className="font-medium text-gray-900 text-sm line-through">
                            {task.title}
                          </p>
                          <p className="text-xs text-gray-400">
                            {task.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {activeTab === "profile" && (
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-gray-900">My Profile</h3>
                <button
                  onClick={() => setEditProfile(!editProfile)}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  {editProfile ? "Cancel" : "Edit"}
                </button>
              </div>

              <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-bold text-2xl">
                  {profile.name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{profile.name}</p>
                  <p className="text-sm text-gray-500">{profile.department}</p>
                </div>
              </div>

              {editProfile ? (
                <div className="space-y-4">
                  {[
                    { key: "name", label: "Full Name" },
                    { key: "phone", label: "Phone" },
                    { key: "email", label: "Email" },
                  ].map(({ key, label }) => (
                    <div key={key}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {label}
                      </label>
                      <input
                        className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={profileForm[key]}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            [key]: e.target.value,
                          })
                        }
                      />
                    </div>
                  ))}
                  <button
                    onClick={handleSaveProfile}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-sm font-medium transition mt-2"
                  >
                    Save Changes
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {[
                    { label: "Full Name", value: profile.name },
                    { label: "Email", value: profile.email },
                    { label: "Phone", value: profile.phone },
                    { label: "Department", value: profile.department },
                    { label: "Role", value: profile.role || "Employee" },
                  ].map(({ label, value }) => (
                    <div
                      key={label}
                      className="flex justify-between items-center py-2 border-b last:border-0"
                    >
                      <span className="text-sm text-gray-500">{label}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {profile.schedule && (
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold text-gray-900 text-sm mb-3">
                    Work Schedule
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(profile.schedule)
                      .filter(([, value]) => value.active)
                      .map(([day, value]) => (
                        <div
                          key={day}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="bg-indigo-50 text-indigo-600 text-xs px-3 py-1 rounded-full font-medium">
                            {day}
                          </span>
                          <span className="text-gray-500">
                            {value.startTime} - {value.endTime}
                          </span>
                        </div>
                      ))}

                    {Object.values(profile.schedule).every(
                      (v) => !v.active,
                    ) && (
                      <p className="text-sm text-gray-400">
                        No schedule set yet
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        {showChat && (
          <div className="w-80 shrink-0">
            <ChatBox
              employee={{ id: profile.id, name: "Manager" }}
              senderRole="employee"
              onClose={() => setShowChat(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
