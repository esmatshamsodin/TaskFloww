
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Circle,
  Timer,
  CircleCheck,
  CalendarDays,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  CheckSquare,
  Clock3,
  AlertCircle,
  Briefcase,
  Sparkles,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  LogOut,
  ListTodo,
  ChevronDown,
  LoaderCircle,
  Play,
  Pause,
  RotateCcw,
  Target,
} from "lucide-react";
import "./style.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const EMPTY_TASK = {
  title: "",
  description: "",
  status: "TODO",
  priority: "MEDIUM",
  category: "",
  dueDate: "",
};

const STATUS_LABELS = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  DONE: "Completed",
};

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => localStorage.getItem("displayName") || "");
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
    overdue: 0,
  });
  const [page, setPage] = useState("ALL");
  const [viewMode, setViewMode] = useState("list");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_TASK);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [focusOpen, setFocusOpen] = useState(false);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusTaskId, setFocusTaskId] = useState("");

  const request = useCallback(
    async (path, options = {}) => {
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      };

      const response = await fetch(`${API}${path}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        let message = `Request failed (${response.status})`;

        try {
          const body = await response.json();
          message = body.message || body.error || message;
        } catch {
          // Response body may be empty.
        }

        throw new Error(message);
      }

      if (response.status === 204) return null;

      // Some DELETE endpoints return 200/202 with an empty body.
      const responseText = await response.text();

      if (!responseText.trim()) return null;

      try {
        return JSON.parse(responseText);
      } catch {
        return responseText;
      }
    },
    [token]
  );

  const loadData = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const statusQuery =
        page === "ALL" ? "" : `?status=${page}`;

      const searchQuery = search.trim()
        ? `${statusQuery ? "&" : "?"}q=${encodeURIComponent(search.trim())}`
        : "";

      const [taskList, dashboard] = await Promise.all([
        request(`/tasks${statusQuery}${searchQuery}`),
        request("/tasks/dashboard"),
      ]);

      setTasks(Array.isArray(taskList) ? taskList : []);

      setStats({
        total: Number(dashboard?.total || 0),
        todo: Number(dashboard?.todo || 0),
        inProgress: Number(dashboard?.inProgress || 0),
        done: Number(dashboard?.done || 0),
        overdue: Number(dashboard?.overdue || 0),
      });
    } catch (err) {
      setError(err.message || "Could not load tasks.");
    } finally {
      setLoading(false);
    }
  }, [token, page, search, request]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!focusRunning) return undefined;
    const intervalId = window.setInterval(() => {
      setFocusSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [focusRunning]);

  useEffect(() => {
    if (focusSeconds === 0) setFocusRunning(false);
  }, [focusSeconds]);

  const categories = useMemo(() => {
    return [
      ...new Set(
        tasks
          .map((task) => task.category?.trim())
          .filter(Boolean)
      ),
    ];
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    if (selectedCategory === "ALL") return tasks;

    return tasks.filter(
      (task) => task.category === selectedCategory
    );
  }, [tasks, selectedCategory]);

  const completion = stats.total
    ? Math.round((stats.done / stats.total) * 100)
    : 0;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const firstName = (user || "there").trim().split(/\s+/)[0];
  const focusTasks = tasks.filter((task) => task.status !== "DONE");
  const selectedFocusTask = focusTasks.find((task) => String(task.id) === String(focusTaskId));
  const focusTimeLabel = `${String(Math.floor(focusSeconds / 60)).padStart(2, "0")}:${String(focusSeconds % 60).padStart(2, "0")}`;

  function openFocusSession() {
    const firstAvailable = focusTasks[0];
    setFocusTaskId(firstAvailable ? String(firstAvailable.id) : "");
    setFocusSeconds(25 * 60);
    setFocusRunning(false);
    setFocusOpen(true);
  }
  function closeFocusSession() {
    setFocusRunning(false);
    setFocusOpen(false);
  }
  function resetFocusSession() {
    setFocusRunning(false);
    setFocusSeconds(25 * 60);
  }

  async function authenticate(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload =
        authMode === "register"
          ? {
              email: email.trim(),
              password,
              displayName: displayName.trim(),
            }
          : {
              email: email.trim(),
              password,
            };

      const data = await request(`/auth/${authMode}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "displayName",
        data.displayName || data.email || "User"
      );

      setToken(data.token);
      setUser(data.displayName || data.email || "User");
    } catch (err) {
      setError(err.message || "Could not sign in.");
    } finally {
      setSaving(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("displayName");

    setToken("");
    setUser("");
    setTasks([]);

    setStats({
      total: 0,
      todo: 0,
      inProgress: 0,
      done: 0,
      overdue: 0,
    });
  }

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_TASK });
    setError("");
    setModalOpen(true);
  }

  function openEdit(task) {
    setEditingId(task.id);

    setForm({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "TODO",
      priority: task.priority || "MEDIUM",
      category: task.category || "",
      dueDate: task.dueDate || "",
    });

    setError("");
    setModalOpen(true);
  }

  async function saveTask(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim() || null,
      category: form.category.trim() || null,
      dueDate: form.dueDate || null,
    };

    try {
      const saved = await request(
        editingId ? `/tasks/${editingId}` : "/tasks",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      if (editingId) {
        setTasks((current) =>
          current.map((task) =>
            String(task.id) === String(editingId)
              ? saved
              : task
          )
        );
      } else {
        setTasks((current) => [saved, ...current]);
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...EMPTY_TASK });

      await loadData();
    } catch (err) {
      setError(err.message || "Could not save task.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteTask(id) {
    if (
      !window.confirm("Are you sure you want to delete this task?")
    ) {
      return;
    }

    setError("");
    setDeletingId(id);

    // Remove immediately from the visible list.
    setTasks((current) =>
      current.filter(
        (task) => String(task.id) !== String(id)
      )
    );

    try {
      await request(`/tasks/${id}`, {
        method: "DELETE",
      });

      const dashboard = await request("/tasks/dashboard");

      setStats({
        total: Number(dashboard?.total || 0),
        todo: Number(dashboard?.todo || 0),
        inProgress: Number(dashboard?.inProgress || 0),
        done: Number(dashboard?.done || 0),
        overdue: Number(dashboard?.overdue || 0),
      });
    } catch (err) {
      await loadData();

      setError(
        err.message ||
          "Could not delete task. Check the Backend response."
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function changeStatus(task, nextStatus) {
    if (task.status === nextStatus) return;

    const updatedPayload = {
      title: task.title,
      description: task.description || null,
      status: nextStatus,
      priority: task.priority || "MEDIUM",
      category: task.category || null,
      dueDate: task.dueDate || null,
    };

    try {
      const updated = await request(`/tasks/${task.id}`, {
        method: "PUT",
        body: JSON.stringify(updatedPayload),
      });

      setTasks((current) =>
        current.map((item) =>
          String(item.id) === String(task.id)
            ? updated
            : item
        )
      );

      const dashboard = await request("/tasks/dashboard");

      setStats({
        total: Number(dashboard?.total || 0),
        todo: Number(dashboard?.todo || 0),
        inProgress: Number(dashboard?.inProgress || 0),
        done: Number(dashboard?.done || 0),
        overdue: Number(dashboard?.overdue || 0),
      });
    } catch (err) {
      setError(err.message || "Could not update task status.");
    }
  }

  if (!token) {
    return (
      <main className="auth-screen">
        <form className="auth-card" onSubmit={authenticate}>
          <div className="brand brand-auth">
            <span className="brand-mark">
              <CheckSquare size={24} />
            </span>
            <span>TaskFlow</span>
          </div>

          <h1>
            {authMode === "login"
              ? "Welcome back"
              : "Create your account"}
          </h1>

          <p className="auth-subtitle">
            {authMode === "login"
              ? "Sign in to continue to your workspace."
              : "Start organizing your work with TaskFlow."}
          </p>

          {authMode === "register" && (
            <label className="field-label">
              Name
              <input
                value={displayName}
                onChange={(event) =>
                  setDisplayName(event.target.value)
                }
                placeholder="Your name"
                required
              />
            </label>
          )}

          <label className="field-label">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              required
            />
          </label>

          <label className="field-label">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </label>

          {error && (
            <div className="error-banner">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <button
            className="primary-button auth-submit"
            type="submit"
            disabled={saving}
          >
            {saving ? (
              <LoaderCircle className="spin" size={17} />
            ) : null}
            {authMode === "login" ? "Sign in" : "Create account"}
          </button>

          <button
            className="auth-switch"
            type="button"
            onClick={() => {
              setAuthMode(
                authMode === "login" ? "register" : "login"
              );
              setError("");
            }}
          >
            {authMode === "login"
              ? "Don't have an account? Create one"
              : "Already have an account? Sign in"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <CheckSquare size={24} />
          </span>
          <span>TaskFlow</span>
        </div>

        <div className="side-section-label">Workspace</div>

        <nav className="side-nav" aria-label="Workspace navigation">
          <button
            className={`nav-item ${page === "ALL" ? "selected" : ""}`}
            onClick={() => setPage("ALL")}
          >
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </button>

          <button
            className={`nav-item ${page === "TODO" ? "selected" : ""}`}
            onClick={() => setPage("TODO")}
          >
            <Circle size={19} />
            <span>To do</span>
            <small>{stats.todo}</small>
          </button>

          <button
            className={`nav-item ${page === "IN_PROGRESS" ? "selected" : ""}`}
            onClick={() => setPage("IN_PROGRESS")}
          >
            <Timer size={19} />
            <span>In progress</span>
            <small>{stats.inProgress}</small>
          </button>

          <button
            className={`nav-item ${page === "DONE" ? "selected" : ""}`}
            onClick={() => setPage("DONE")}
          >
            <CircleCheck size={19} />
            <span>Completed</span>
            <small>{stats.done}</small>
          </button>
        </nav>

        <div className="side-section-label category-label">
          Categories <span className="category-dot" />
        </div>

        <div className="category-list">
          {categories.length ? (
            categories.map((category) => (
              <button
                key={category}
                className={`category-item ${
                  selectedCategory === category
                    ? "category-selected"
                    : ""
                }`}
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === category
                      ? "ALL"
                      : category
                  )
                }
              >
                <span className="category-color" />
                {category}
              </button>
            ))
          ) : (
            <span className="category-empty">
              Add a category to your tasks
            </span>
          )}
        </div>

        <div className="focus-card">
          <Sparkles size={19} />
          <strong>Stay focused</strong>
          <p>Small steps every day lead to big results.</p>
        </div>

        <button className="logout-button" onClick={logout}>
          <LogOut size={17} />
          Sign out
        </button>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span>
            <span className="slash">/</span>
            <strong>
              {page === "ALL" ? "Overview" : STATUS_LABELS[page]}
            </strong>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks..."
              />
              <kbd>/</kbd>
            </div>

            <button
              className="icon-button notification-button"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <i />
            </button>

            <button className="avatar" title={user}>
              {(firstName[0] || "U").toUpperCase()}
            </button>
          </div>
        </header>

        <main className="content-area">
          {error && (
            <div className="error-banner page-error">
              <AlertCircle size={16} />
              {error}
              <button
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <section className="welcome-row">
            <div>
              <div className="date-line">
                <CalendarDays size={15} />
                {today}
              </div>

              <h1>
                Good to see you, <span>{firstName}</span>{" "}
                <span className="wave">👋</span>
              </h1>

              <p>
                Here's what's happening with your projects today.
              </p>
            </div>

            <button
              className="primary-button new-task-button"
              onClick={openCreate}
            >
              <Plus size={18} />
              New task
            </button>
          </section>

          <section className="stats-grid">
            <StatCard
              label="Total tasks"
              value={stats.total}
              note="All your tasks"
              icon={<CheckSquare size={21} />}
              tone="purple"
            />

            <StatCard
              label="In progress"
              value={stats.inProgress}
              note="Currently working"
              icon={<Timer size={21} />}
              tone="violet"
            />

            <StatCard
              label="Completed"
              value={stats.done}
              note={`${completion}% completion`}
              icon={<CircleCheck size={21} />}
              tone="green"
            />

            <StatCard
              label="Overdue"
              value={stats.overdue}
              note="Needs your attention"
              icon={<Clock3 size={21} />}
              tone="orange"
            />
          </section>

          {page === "ALL" ? (
            <section className="dashboard-grid">
              <div className="surface overview-surface">
                <div className="surface-heading">
                  <div>
                    <h2>Task overview</h2>
                    <p>Your productivity at a glance</p>
                  </div>
                  <button className="quiet-icon" aria-label="Overview options">
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <div className="overview-chart-area">
                  <div
                    className="donut"
                    style={{ "--progress": `${completion}%` }}
                  >
                    <div className="donut-inner">
                      <strong>{completion}%</strong>
                      <span>completed</span>
                    </div>
                  </div>

                  <div className="chart-legend">
                    <Legend color="blue" label="To do" value={stats.todo} />
                    <Legend
                      color="purple"
                      label="In progress"
                      value={stats.inProgress}
                    />
                    <Legend
                      color="green"
                      label="Completed"
                      value={stats.done}
                    />
                  </div>
                </div>

                <div className="overview-footer">
                  <span>
                    <ListTodo size={15} /> {stats.total} tasks in total
                  </span>
                  <span>
                    {stats.overdue
                      ? `${stats.overdue} overdue`
                      : "You're on track"}
                  </span>
                </div>
              </div>

              <div className="surface quick-actions-surface">
                <div className="surface-heading">
                  <div>
                    <h2>Quick actions</h2>
                    <p>Make progress faster</p>
                  </div>
                  <Sparkles className="sparkle-icon" size={20} />
                </div>

                <button className="quick-action" onClick={openCreate}>
                  <span className="quick-icon purple">
                    <Plus size={21} />
                  </span>
                  <span>
                    <strong>Create a new task</strong>
                    <small>Plan your next activity</small>
                  </span>
                  <ArrowUpRight size={18} />
                </button>

                <button
                  className="quick-action"
                  onClick={() => setPage("TODO")}
                >
                  <span className="quick-icon orange">
                    <AlertCircle size={20} />
                  </span>
                  <span>
                    <strong>Review pending tasks</strong>
                    <small>{stats.todo} tasks waiting for you</small>
                  </span>
                  <ArrowUpRight size={18} />
                </button>

                <button className="quick-action" onClick={openFocusSession}>
                  <span className="quick-icon violet"><Target size={20} /></span>
                  <span><strong>Start a focus session</strong><small>25 minutes · one task at a time</small></span>
                  <ArrowUpRight size={18} />
                </button>

                <button
                  className="quick-action"
                  onClick={() => setPage("DONE")}
                >
                  <span className="quick-icon green">
                    <CircleCheck size={20} />
                  </span>
                  <span>
                    <strong>View completed tasks</strong>
                    <small>Celebrate your progress</small>
                  </span>
                  <ArrowUpRight size={18} />
                </button>
              </div>
            </section>
          ) : null}

          <section className="surface task-list-surface">
            <div className="task-list-heading">
              <div>
                <h2>
                  {page === "ALL" ? "Recent tasks" : STATUS_LABELS[page]}
                </h2>
                <p>
                  {selectedCategory === "ALL"
                    ? "Keep your work moving forward"
                    : `Category: ${selectedCategory}`}
                </p>
              </div>

              <div className="list-heading-controls">
                <div className="view-switch" role="group" aria-label="Task view">
                  <button
                    className={
                      viewMode === "list" ? "view-switch-active" : ""
                    }
                    onClick={() => setViewMode("list")}
                    type="button"
                  >
                    List
                  </button>

                  <button
                    className={
                      viewMode === "board" ? "view-switch-active" : ""
                    }
                    onClick={() => {
                      setPage("ALL");
                      setViewMode("board");
                    }}
                    type="button"
                  >
                    Board
                  </button>
                </div>

                <label className="category-filter">
                  <Briefcase size={15} />
                  <select
                    value={selectedCategory}
                    onChange={(event) =>
                      setSelectedCategory(event.target.value)
                    }
                  >
                    <option value="ALL">All categories</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} />
                </label>

                <button
                  className="primary-button compact-button"
                  onClick={openCreate}
                >
                  <Plus size={16} />
                  Add task
                </button>
              </div>
            </div>

            {loading ? (
              <div className="loading-state">
                <LoaderCircle className="spin" size={22} />
                Loading tasks...
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="empty-state">
                <span><CheckSquare size={25} /></span>
                <strong>No tasks here yet</strong>
                <p>Create a task or change your filters to see your work.</p>
                <button className="primary-button" onClick={openCreate}>
                  <Plus size={16} />
                  Create task
                </button>
              </div>
            ) : viewMode === "board" ? (
              <div className="kanban-board">
                {[
                  { status: "TODO", title: "To do", tone: "todo" },
                  {
                    status: "IN_PROGRESS",
                    title: "In progress",
                    tone: "progress",
                  },
                  { status: "DONE", title: "Completed", tone: "done" },
                ].map((column) => {
                  const columnTasks = visibleTasks.filter(
                    (task) =>
                      (task.status || "TODO") === column.status
                  );

                  return (
                    <div
                      key={column.status}
                      className={`kanban-column kanban-${column.tone}`}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();

                        const taskId =
                          event.dataTransfer.getData("text/task-id");

                        const draggedTask = visibleTasks.find(
                          (task) => String(task.id) === String(taskId)
                        );

                        if (draggedTask) {
                          changeStatus(draggedTask, column.status);
                        }
                      }}
                    >
                      <div className="kanban-column-heading">
                        <div>
                          <span className="kanban-status-dot" />
                          <h3>{column.title}</h3>
                        </div>
                        <span className="kanban-count">
                          {columnTasks.length}
                        </span>
                      </div>

                      <div className="kanban-cards">
                        {columnTasks.map((task) => (
                          <article
                            key={task.id}
                            className="kanban-card"
                            draggable
                            onDragStart={(event) => {
                              event.dataTransfer.setData(
                                "text/task-id",
                                String(task.id)
                              );
                              event.dataTransfer.effectAllowed = "move";
                            }}
                          >
                            <div className="kanban-card-top">
                              <span
                                className={`priority-pill priority-${(
                                  task.priority || "MEDIUM"
                                ).toLowerCase()}`}
                              >
                                {(task.priority || "MEDIUM").toLowerCase()}
                              </span>

                              <div className="row-actions">
                                <button
                                  className="row-action"
                                  onClick={() => openEdit(task)}
                                  aria-label={`Edit ${task.title}`}
                                >
                                  <Pencil size={14} />
                                </button>

                                <button
                                  className="row-action delete-action"
                                  onClick={() => deleteTask(task.id)}
                                  disabled={
                                    deletingId !== null &&
                                    String(deletingId) === String(task.id)
                                  }
                                  aria-label={`Delete ${task.title}`}
                                >
                                  {deletingId !== null &&
                                  String(deletingId) === String(task.id) ? (
                                    <LoaderCircle
                                      className="spin"
                                      size={14}
                                    />
                                  ) : (
                                    <Trash2 size={14} />
                                  )}
                                </button>
                              </div>
                            </div>

                            <h4>{task.title}</h4>

                            {task.description ? (
                              <p className="kanban-description">
                                {task.description}
                              </p>
                            ) : null}

                            <div className="kanban-card-footer">
                              <span className="category-pill">
                                {task.category || "Uncategorized"}
                              </span>

                              {task.dueDate ? (
                                <span className="kanban-due">
                                  <CalendarDays size={13} />
                                  {new Date(
                                    `${task.dueDate}T00:00:00`
                                  ).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                  })}
                                </span>
                              ) : null}
                            </div>
                          </article>
                        ))}

                        {columnTasks.length === 0 ? (
                          <div className="kanban-empty">
                            Drop tasks here
                          </div>
                        ) : null}
                      </div>

                      <button
                        className="kanban-add"
                        onClick={() => {
                          setForm({
                            ...EMPTY_TASK,
                            status: column.status,
                          });
                          setEditingId(null);
                          setError("");
                          setModalOpen(true);
                        }}
                      >
                        <Plus size={15} />
                        Add task
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="task-table-wrap">
                <table className="task-table">
                  <thead>
                    <tr>
                      <th>Task</th>
                      <th>Category</th>
                      <th>Due date</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>

                  <tbody>
                    {visibleTasks.map((task) => (
                      <tr key={task.id}>
                        <td>
                          <div className="task-title-cell">
                            <span
                              className={`task-check ${
                                task.status === "DONE"
                                  ? "task-check-done"
                                  : ""
                              }`}
                            >
                              {task.status === "DONE" ? (
                                <CheckSquare size={15} />
                              ) : (
                                <Circle size={15} />
                              )}
                            </span>

                            <span>
                              <strong>{task.title}</strong>
                              {task.description ? (
                                <small>{task.description}</small>
                              ) : null}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span className="category-pill">
                            {task.category || "Uncategorized"}
                          </span>
                        </td>

                        <td className="due-cell">
                          {task.dueDate
                            ? new Date(
                                `${task.dueDate}T00:00:00`
                              ).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })
                            : "—"}
                        </td>

                        <td>
                          <span
                            className={`priority-pill priority-${(
                              task.priority || "MEDIUM"
                            ).toLowerCase()}`}
                          >
                            {(task.priority || "MEDIUM").toLowerCase()}
                          </span>
                        </td>

                        <td>
                          <label
                            className={`status-select status-${(
                              task.status || "TODO"
                            ).toLowerCase()}`}
                          >
                            <select
                              value={task.status || "TODO"}
                              onChange={(event) =>
                                changeStatus(task, event.target.value)
                              }
                              aria-label={`Status for ${task.title}`}
                            >
                              <option value="TODO">To do</option>
                              <option value="IN_PROGRESS">In progress</option>
                              <option value="DONE">Completed</option>
                            </select>
                            <ChevronDown size={13} />
                          </label>
                        </td>

                        <td>
                          <div className="row-actions">
                            <button
                              className="row-action"
                              onClick={() => openEdit(task)}
                              aria-label={`Edit ${task.title}`}
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              className="row-action delete-action"
                              onClick={() => deleteTask(task.id)}
                              disabled={
                                deletingId !== null &&
                                String(deletingId) === String(task.id)
                              }
                              aria-label={`Delete ${task.title}`}
                            >
                              {deletingId !== null &&
                              String(deletingId) === String(task.id) ? (
                                <LoaderCircle
                                  className="spin"
                                  size={15}
                                />
                              ) : (
                                <Trash2 size={15} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="app-footer">
            TaskFlow <span>·</span> Stay organized, stay focused.
          </footer>
        </main>
      </div>

      {focusOpen && (
        <div className="focus-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeFocusSession();
        }}>
          <section className="focus-session" role="dialog" aria-modal="true" aria-labelledby="focus-title">
            <button className="focus-close" onClick={closeFocusSession} aria-label="Close focus session"><X size={19} /></button>
            <div className="focus-kicker"><Target size={16} /> FOCUS MODE</div>
            <h2 id="focus-title">One thing at a time.</h2>
            <p className="focus-description">Choose a task, silence distractions, and make meaningful progress.</p>
            <label className="focus-task-label">Focusing on
              <select value={focusTaskId} onChange={(event) => setFocusTaskId(event.target.value)} disabled={focusRunning}>
                <option value="">Choose a task</option>
                {focusTasks.map((task) => <option key={task.id} value={String(task.id)}>{task.title}</option>)}
              </select>
            </label>
            <div className={`focus-clock ${focusSeconds === 0 ? "focus-finished" : ""}`}>{focusTimeLabel}</div>
            <div className="focus-clock-caption">{focusSeconds === 0 ? "Session complete — great work!" : focusRunning ? "Stay with this task" : "25-minute focus session"}</div>
            <div className="focus-controls">
              <button className="focus-start" disabled={!focusTaskId || focusTasks.length === 0} onClick={() => {
                if (focusSeconds === 0) setFocusSeconds(25 * 60);
                setFocusRunning((running) => !running);
              }}>
                {focusRunning ? <Pause size={18} /> : <Play size={18} />}
                {focusRunning ? "Pause" : focusSeconds === 0 ? "Start again" : "Start focus"}
              </button>
              <button className="focus-reset" onClick={resetFocusSession} aria-label="Reset timer"><RotateCcw size={18} /></button>
            </div>
            {focusTasks.length === 0 && <p className="focus-empty">You have no unfinished tasks. Add a task to begin.</p>}
            {selectedFocusTask && <div className="focus-selected-task"><span>Selected task</span><strong>{selectedFocusTask.title}</strong></div>}
          </section>
        </div>
      )}

      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <form className="task-modal" onSubmit={saveTask}>
            <div className="modal-heading">
              <div>
                <h2>{editingId ? "Edit task" : "Create a new task"}</h2>
                <p>Fill in the details for your task.</p>
              </div>

              <button
                type="button"
                className="quiet-icon"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <label className="field-label">
              Task title
              <input
                autoFocus
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="What needs to be done?"
                maxLength={160}
                required
              />
            </label>

            <label className="field-label">
              Description
              <textarea
                value={form.description || ""}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="Add a few details (optional)"
                maxLength={2000}
                rows={3}
              />
            </label>

            <div className="form-two-col">
              <label className="field-label">
                Category
                <input
                  value={form.category || ""}
                  onChange={(event) =>
                    setForm({ ...form, category: event.target.value })
                  }
                  placeholder="e.g. Work"
                />
              </label>

              <label className="field-label">
                Due date
                <input
                  type="date"
                  value={form.dueDate || ""}
                  onChange={(event) =>
                    setForm({ ...form, dueDate: event.target.value })
                  }
                />
              </label>
            </div>

            <div className="form-two-col">
              <label className="field-label">
                Status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value })
                  }
                >
                  <option value="TODO">To do</option>
                  <option value="IN_PROGRESS">In progress</option>
                  <option value="DONE">Completed</option>
                </select>
              </label>

              <label className="field-label">
                Priority
                <select
                  value={form.priority}
                  onChange={(event) =>
                    setForm({ ...form, priority: event.target.value })
                  }
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </label>
            </div>

            {error && (
              <div className="error-banner">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle className="spin" size={16} />
                ) : (
                  <CheckSquare size={16} />
                )}
                {editingId ? "Save changes" : "Create task"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, note, icon, tone }) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span>{label}</span>
        <span className={`stat-icon tone-${tone}`}>{icon}</span>
      </div>
      <strong className="stat-value">{value}</strong>
      <div className={`stat-note note-${tone}`}>
        <i />
        {note}
      </div>
    </article>
  );
}

function Legend({ color, label, value }) {
  return (
    <div className="legend-item">
      <span className={`legend-dot dot-${color}`} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
