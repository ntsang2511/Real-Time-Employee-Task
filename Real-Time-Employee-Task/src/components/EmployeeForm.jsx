import { useState } from "react";
const ROLES = ['Employee', 'Team Lead', 'Manager']
export default function EmployeeForm({ initial, error, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    email: initial?.email || "",
    department: initial?.department || "",
    phone: initial?.phone || "",
    role: initial?.role || "Employee",
  });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.department || !form.phone) return;
    setLoading(true);
    await onSaved(form);
    setLoading(false);
  };

  const inputInfo = [
    { key: "name", label: "Full Name", placeholder: "Nguyen Van A" },
    { key: "email", label: "Email", placeholder: "example@gmail.com" },
    { key: "phone", label: "Phone", placeholder: "+84*********" },
    { key: "department", label: "Department", placeholder: "Engineering" },
  ];
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-5">
          {initial ? "Edit Employee" : "Add Employee"}
        </h2>
        {inputInfo.map(({ key, label, placeholder }) => (
          <div key={key} className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {label}
            </label>
            <input
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder={placeholder}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </div>
        ))}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
          <select
            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        {error && (
          <p className="text-red-500 text-sm mb-4">{error}</p>
        )}
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-50"
          >
            {loading ? "Saving..." : initial ? "Save Changes" : "Add Employee"}
          </button>
          <button
            onClick={onClose}
            className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-600 py-2.5 rounded-xl text-sm transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
