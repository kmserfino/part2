"use client";
import React, { useEffect, useState } from "react";

// ...existing code...

type Task = {
  _id: string;
  title: string;
  description: string;
  status: "pending" | "in-progress" | "completed";
  createdAt?: string;
};

const statusColors: Record<string, string> = {
  pending: "bg-blue-100 text-blue-800 border-blue-300",
  "in-progress": "bg-blue-200 text-blue-900 border-blue-400",
  completed: "bg-green-100 text-green-800 border-green-300",
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchTasks = async () => {
    setLoading(true);
    let url = "http://localhost:8000/tasks?";
    if (search) url += `keyword=${encodeURIComponent(search)}&`;
    if (filterStatus) url += `status=${encodeURIComponent(filterStatus)}&`;
    const res = await fetch(url);
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line
  }, [search, filterStatus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editId) {
      await fetch(`http://localhost:8000/tasks/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, status }),
      });
      setEditId(null);
    } else {
      await fetch("http://localhost:8000/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, status }),
      });
    }
    setTitle("");
    setDescription("");
    setStatus("pending");
    fetchTasks();
  };

  const handleEdit = (task: Task) => {
    setEditId(task._id);
    setTitle(task.title);
    setDescription(task.description);
    setStatus(task.status);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (deleteId) {
      await fetch(`http://localhost:8000/tasks/${deleteId}`, { method: "DELETE" });
      fetchTasks();
    }
    setShowDeleteModal(false);
    setDeleteId(null);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] font-sans text-[var(--foreground)] flex flex-col items-center py-12 px-4">
      <div className="w-full max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-5xl font-bold text-blue-900 mb-2">Task Manager</h1>
            <p className="text-lg text-blue-700">Organize and track your tasks efficiently</p>
          </div>
          <button
            className="bg-blue-900 text-white font-semibold px-6 py-3 rounded-xl shadow hover:bg-blue-700 transition mt-6 md:mt-0 cursor-pointer"
            onClick={() => {
              setEditId(null);
              setTitle("");
              setDescription("");
              setStatus("pending");
              setShowModal(true);
            }}
          >+ New Task</button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <input
            className="flex-1 border border-blue-300 rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400 font-sans text-lg"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks by title or description..."
          />
          <select
            className="border border-blue-300 rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400 font-sans text-lg"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="">All Tasks</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {loading ? (
            <div className="col-span-3 text-blue-600 text-center py-8">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="col-span-3 text-blue-600 text-center py-8">No tasks found.</div>
          ) : (
            tasks.map(task => (
              <div
                key={task._id}
                className="bg-white rounded-2xl shadow-md p-6 border border-blue-100 flex flex-col justify-between min-h-[200px]"
              >
                <div className="flex items-center gap-2 mb-4">
                  {task.status === "pending" && (
                    <span className="inline-flex w-7 h-7 rounded-full border-2 border-blue-300 items-center justify-center">
                      <span className="text-base text-blue-700 flex items-center justify-center">○</span>
                    </span>
                  )}
                  {task.status === "in-progress" && (
                    <span className="inline-flex w-7 h-7 rounded-full border-2 border-blue-400 items-center justify-center">
                      <span className="text-base text-blue-900 flex items-center justify-center">⏲️</span>
                    </span>
                  )}
                  {task.status === "completed" && (
                    <span className="inline-flex w-7 h-7 rounded-full border-2 border-green-400 items-center justify-center">
                      <span className="text-base text-green-700 flex items-center justify-center">✔️</span>
                    </span>
                  )}
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border capitalize ml-2 ${
                      task.status === "pending"
                        ? "bg-blue-100 text-blue-800 border-blue-300"
                        : task.status === "in-progress"
                        ? "bg-blue-200 text-blue-900 border-blue-400"
                        : "bg-green-100 text-green-800 border-green-300"
                    }`}
                  >
                    {task.status === "pending" && "Pending"}
                    {task.status === "in-progress" && "In Progress"}
                    {task.status === "completed" && "Completed"}
                  </span>
                </div>
                <div className="mb-2">
                  <div className="font-bold text-xl mb-1 text-blue-900">{task.title}</div>
                  <div className="text-base text-blue-700 mb-2">{task.description}</div>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-gray-500">Created {task.createdAt ? new Date(task.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : ""}</div>
                  <div className="flex gap-2">
                    <button
                      className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 transition text-sm cursor-pointer"
                      onClick={() => handleEdit(task)}
                    >Edit</button>
                    <button
                      className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition text-sm cursor-pointer"
                      onClick={() => handleDelete(task._id)}
                    >Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Task Form Modal (shown when adding or editing) */}
        {showModal && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-blue-100 w-full max-w-md">
              <h2 className="text-2xl font-semibold mb-6 text-blue-700">{editId ? "Edit Task" : "Add Task"}</h2>
              <form
                onSubmit={async e => {
                  await handleSubmit(e);
                  setShowModal(false);
                }}
                className="flex flex-col gap-6"
              >
                <div>
                  <label className="block text-blue-900 font-medium mb-2">Title</label>
                  <input
                    className="w-full border border-blue-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 font-sans text-base"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Task title"
                    required
                  />
                </div>
                <div>
                  <label className="block text-blue-900 font-medium mb-2">Description</label>
                  <textarea
                    className="w-full border border-blue-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 font-sans text-base"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Task description"
                  />
                </div>
                <div>
                  <label className="block text-blue-900 font-medium mb-2">Status</label>
                  <select
                    className="w-full border border-blue-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 font-sans text-base"
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div className="flex gap-4 items-center">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white font-semibold px-8 py-2 rounded-lg shadow hover:bg-blue-700 transition cursor-pointer"
                  >
                    {editId ? "Update Task" : "Add Task"}
                  </button>
                  <button
                    type="button"
                    className="text-blue-600 underline cursor-pointer"
                    onClick={() => {
                      setEditId(null);
                      setTitle("");
                      setDescription("");
                      setStatus("pending");
                      setShowModal(false);
                    }}
                  >Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-blue-100 w-full max-w-sm">
              <h2 className="text-xl font-semibold mb-6 text-blue-700">Are you sure you want to delete this task?</h2>
              <div className="flex gap-4 justify-end">
                <button
                  className="bg-red-600 text-white font-semibold px-6 py-2 rounded-lg shadow hover:bg-red-700 transition cursor-pointer"
                  onClick={confirmDelete}
                >Delete</button>
                <button
                  className="text-blue-600 underline cursor-pointer px-6 py-2"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeleteId(null);
                  }}
                >Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
