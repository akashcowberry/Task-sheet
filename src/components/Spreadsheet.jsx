import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Trash2,
  Mail,
  CheckSquare,
  Clock,
  AlertCircle,
  Search,
  ArrowUpDown,
  PlusCircle,
  X,
  PhoneCall,
  RefreshCw,
  Save,
  FolderOpen,
  Edit2,
  Copy,
  Download,
  Upload,
  Grid,
  List,
  ChevronDown,
  Filter,
  LayoutGrid,
  ListTodo,
  Calendar,
  User,
  AtSign,
  Phone,
  FileText,
  Sparkles,
} from "lucide-react";
import {
  getWhatsAppUrl,
  sendEmailJSNotification,
  showBrowserNotification,
} from "../utils/notifications";

const COLUMNS = [
  {
    key: "title",
    label: "Task Title",
    type: "text",
    placeholder: "Enter task...",
    width: "240px",
    icon: ListTodo,
  },
  {
    key: "priority",
    label: "Priority",
    type: "select",
    options: ["Low", "Medium", "High"],
    width: "110px",
    icon: AlertCircle,
  },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: ["Todo", "In Progress", "Done"],
    width: "120px",
    icon: CheckSquare,
  },
  {
    key: "deadline",
    label: "Deadline",
    type: "date",
    width: "130px",
    icon: Calendar,
  },
  {
    key: "assignee",
    label: "Assigned To",
    type: "text",
    placeholder: "Name",
    width: "150px",
    icon: User,
  },
  {
    key: "assigneeEmail",
    label: "Email Address",
    type: "email",
    placeholder: "email@example.com",
    width: "200px",
    icon: AtSign,
  },
  {
    key: "phone",
    label: "WhatsApp #",
    type: "text",
    placeholder: "+91...",
    width: "150px",
    icon: Phone,
  },
  {
    key: "notes",
    label: "Notes",
    type: "text",
    placeholder: "Add details...",
    width: "220px",
    icon: FileText,
  },
];

// Saved Sheets Manager Component with improved UI
const SavedSheetsManager = ({
  sheets,
  onLoadSheet,
  onDeleteSheet,
  onRenameSheet,
  onExportSheet,
  onImportSheet,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [editingSheet, setEditingSheet] = useState(null);
  const [editName, setEditName] = useState("");

  const filteredSheets = sheets.filter((sheet) =>
    sheet.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleRename = (sheet) => {
    if (editName.trim() && editName !== sheet.name) {
      onRenameSheet(sheet.id, editName);
    }
    setEditingSheet(null);
    setEditName("");
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-blue-600" />
            Saved Sheets
          </h3>
          <div className="flex gap-1 bg-white rounded-lg p-1 shadow-sm">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "grid"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
              aria-label="Grid view"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "list"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search sheets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm transition-all"
            aria-label="Search saved sheets"
          />
        </div>
      </div>

      {/* Sheets Grid/List */}
      <div className="p-5 max-h-[420px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
        {filteredSheets.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <FolderOpen className="w-16 h-16 mx-auto mb-3 text-gray-300" />
            <p className="text-sm font-medium">No saved sheets found</p>
            <p className="text-xs text-gray-400 mt-1">
              Create your first sheet by saving your tasks
            </p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSheets.map((sheet) => (
              <div
                key={sheet.id}
                className="group border border-gray-200 rounded-xl p-4 hover:shadow-lg transition-all duration-200 bg-white hover:border-blue-200"
              >
                {editingSheet === sheet.id ? (
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onBlur={() => handleRename(sheet)}
                    onKeyDown={(e) => e.key === "Enter" && handleRename(sheet)}
                    autoFocus
                    className="w-full px-3 py-1.5 border-2 border-blue-400 rounded-lg text-sm font-medium mb-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  />
                ) : (
                  <h4 className="font-semibold text-gray-800 mb-1 truncate group-hover:text-blue-600 transition-colors">
                    {sheet.name}
                  </h4>
                )}
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                  <span className="flex items-center gap-1">
                    <ListTodo className="w-3 h-3" />
                    {sheet.tasks?.length || 0} tasks
                  </span>
                  <span>•</span>
                  <span>Updated {formatDate(sheet.updatedAt)}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onLoadSheet(sheet)}
                    className="flex-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-all shadow-sm hover:shadow-md"
                  >
                    Open
                  </button>
                  <button
                    onClick={() => {
                      setEditingSheet(sheet.id);
                      setEditName(sheet.name);
                    }}
                    className="p-1.5 text-gray-500 hover:text-blue-600 transition-colors hover:bg-blue-50 rounded-lg"
                    aria-label="Rename sheet"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onExportSheet(sheet)}
                    className="p-1.5 text-gray-500 hover:text-green-600 transition-colors hover:bg-green-50 rounded-lg"
                    aria-label="Export sheet"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete "${sheet.name}"?`))
                        onDeleteSheet(sheet.id);
                    }}
                    className="p-1.5 text-gray-500 hover:text-red-600 transition-colors hover:bg-red-50 rounded-lg"
                    aria-label="Delete sheet"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredSheets.map((sheet) => (
              <div
                key={sheet.id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all group"
              >
                <div className="flex-1 min-w-0">
                  {editingSheet === sheet.id ? (
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onBlur={() => handleRename(sheet)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleRename(sheet)
                      }
                      autoFocus
                      className="px-3 py-1.5 border-2 border-blue-400 rounded-lg text-sm font-medium w-full max-w-xs"
                    />
                  ) : (
                    <div>
                      <p className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors truncate">
                        {sheet.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {sheet.tasks?.length || 0} tasks • Updated{" "}
                        {formatDate(sheet.updatedAt)}
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex gap-1 ml-4 flex-shrink-0">
                  <button
                    onClick={() => onLoadSheet(sheet)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    title="Open"
                  >
                    <FolderOpen className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setEditingSheet(sheet.id);
                      setEditName(sheet.name);
                    }}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-all"
                    title="Rename"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onExportSheet(sheet)}
                    className="p-2 text-gray-500 hover:bg-green-50 hover:text-green-600 rounded-lg transition-all"
                    title="Export"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete "${sheet.name}"?`))
                        onDeleteSheet(sheet.id);
                    }}
                    className="p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer with Import */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <button
          onClick={() => document.getElementById("import-sheet-input").click()}
          className="w-full px-4 py-2.5 bg-white text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-100 transition-all border border-gray-200 flex items-center justify-center gap-2 shadow-sm hover:shadow"
        >
          <Upload className="w-4 h-4" />
          Import Sheet from File
        </button>
        <input
          id="import-sheet-input"
          type="file"
          accept=".json"
          onChange={(e) => onImportSheet(e)}
          className="hidden"
          aria-label="Import sheet file"
        />
      </div>
    </div>
  );
};

export default function Spreadsheet({
  sheets: externalSheets,
  activeSheetName,
  tasks,
  onAddSheet,
  onDeleteSheet,
  onRenameSheet,
  onChangeActiveSheet,
  onUpdateTasks,
  emailConfig,
}) {
  const [activeCell, setActiveCell] = useState(null);
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState(null);
  const [renamingSheet, setRenamingSheet] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [notifStatus, setNotifStatus] = useState({ type: "", text: "" });
  const [showSavedSheets, setShowSavedSheets] = useState(false);
  const [savedSheets, setSavedSheets] = useState([]);
  const [currentSheetId, setCurrentSheetId] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");

  const containerRef = useRef(null);
  const editInputRef = useRef(null);

  // Load saved sheets from localStorage
  useEffect(() => {
    const loadSavedSheets = () => {
      const saved = localStorage.getItem("task_tracker_saved_sheets");
      if (saved) {
        try {
          const sheets = JSON.parse(saved);
          setSavedSheets(sheets);
        } catch (e) {
          console.error("Failed to load saved sheets", e);
        }
      }
    };
    loadSavedSheets();
  }, []);

  // Save sheets to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(
      "task_tracker_saved_sheets",
      JSON.stringify(savedSheets),
    );
  }, [savedSheets]);

  // Mark as dirty when tasks change
  useEffect(() => {
    if (tasks.length > 0) {
      setIsDirty(true);
    }
  }, [tasks]);

  // Auto-focus when edit starts
  useEffect(() => {
    if (editingCell && editInputRef.current) {
      editInputRef.current.focus();
      if (editInputRef.current.select) editInputRef.current.select();
    }
  }, [editingCell]);

  const startEditing = (rowIndex, colKey) => {
    setEditingCell({ rowIndex, colKey });
    setEditValue(tasks[rowIndex]?.[colKey] ?? "");
  };

  const saveEdit = () => {
    if (!editingCell) return;
    const { rowIndex, colKey } = editingCell;
    const updated = tasks.map((t, i) =>
      i === rowIndex ? { ...t, [colKey]: editValue } : t,
    );
    onUpdateTasks(updated);
    setEditingCell(null);
    setIsDirty(true);
  };

  const cancelEdit = () => setEditingCell(null);

  // Keyboard navigation with accessibility
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (editingCell) {
        if (e.key === "Enter") {
          e.preventDefault();
          saveEdit();
        }
        if (e.key === "Escape") {
          e.preventDefault();
          cancelEdit();
        }
        return;
      }
      if (!activeCell) return;
      const { rowIndex, colKey } = activeCell;
      const colIdx = COLUMNS.findIndex((c) => c.key === colKey);

      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          if (rowIndex > 0) setActiveCell({ rowIndex: rowIndex - 1, colKey });
          break;
        case "ArrowDown":
          e.preventDefault();
          if (rowIndex < tasks.length - 1)
            setActiveCell({ rowIndex: rowIndex + 1, colKey });
          break;
        case "ArrowLeft":
          e.preventDefault();
          if (colIdx > 0)
            setActiveCell({ rowIndex, colKey: COLUMNS[colIdx - 1].key });
          break;
        case "ArrowRight":
          e.preventDefault();
          if (colIdx < COLUMNS.length - 1)
            setActiveCell({ rowIndex, colKey: COLUMNS[colIdx + 1].key });
          break;
        case "Enter":
          e.preventDefault();
          startEditing(rowIndex, colKey);
          break;
        case "Escape":
          e.preventDefault();
          setActiveCell(null);
          break;
        default:
          if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            setEditingCell({ rowIndex, colKey });
            setEditValue(e.key);
          }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeCell, editingCell, tasks]);

  // Click outside → deselect
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setActiveCell(null);
        setEditingCell(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Row operations
  const addRow = () => {
    const newRow = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: "",
      priority: "Medium",
      status: "Todo",
      deadline: "",
      assignee: "",
      assigneeEmail: "",
      phone: "",
      notes: "",
    };
    onUpdateTasks([...tasks, newRow]);
    setActiveCell({ rowIndex: tasks.length, colKey: "title" });
    setIsDirty(true);
  };

  const toggleSelectRow = (i) =>
    setSelectedRows((s) =>
      s.includes(i) ? s.filter((r) => r !== i) : [...s, i],
    );
  const toggleSelectAll = () =>
    setSelectedRows((s) =>
      s.length === tasks.length ? [] : tasks.map((_, i) => i),
    );

  const deleteSelected = () => {
    if (selectedRows.length === 0) return;
    if (!window.confirm(`Delete ${selectedRows.length} selected task(s)?`))
      return;
    onUpdateTasks(tasks.filter((_, i) => !selectedRows.includes(i)));
    setSelectedRows([]);
    setActiveCell(null);
    setEditingCell(null);
    setIsDirty(true);
  };

  const duplicateRow = (idx) => {
    const copy = {
      ...tasks[idx],
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: tasks[idx].title ? `${tasks[idx].title} (Copy)` : "",
    };
    const updated = [...tasks];
    updated.splice(idx + 1, 0, copy);
    onUpdateTasks(updated);
    setIsDirty(true);
  };

  // Save current sheet
  const saveCurrentSheet = () => {
    const sheetName = window.prompt("Enter sheet name:", activeSheetName);
    if (!sheetName) return;

    const existingSheetIndex = savedSheets.findIndex(
      (s) => s.name === sheetName,
    );
    const newSheet = {
      id:
        existingSheetIndex >= 0
          ? savedSheets[existingSheetIndex].id
          : Date.now().toString(),
      name: sheetName,
      tasks: tasks,
      createdAt:
        existingSheetIndex >= 0
          ? savedSheets[existingSheetIndex].createdAt
          : Date.now(),
      updatedAt: Date.now(),
    };

    if (existingSheetIndex >= 0) {
      const updated = [...savedSheets];
      updated[existingSheetIndex] = newSheet;
      setSavedSheets(updated);
      showAlert("success", `✨ Sheet "${sheetName}" updated!`);
    } else {
      setSavedSheets([...savedSheets, newSheet]);
      showAlert("success", `✨ Sheet "${sheetName}" saved!`);
    }
    setIsDirty(false);
  };

  // Load a saved sheet
  const loadSavedSheet = (sheet) => {
    if (
      isDirty &&
      !window.confirm("Current sheet has unsaved changes. Load anyway?")
    )
      return;

    onUpdateTasks(sheet.tasks);
    onChangeActiveSheet(sheet.name);
    setCurrentSheetId(sheet.id);
    setIsDirty(false);
    setShowSavedSheets(false);
    showAlert("success", `📂 Loaded "${sheet.name}"`);
  };

  // Delete saved sheet
  const deleteSavedSheet = (sheetId) => {
    setSavedSheets(savedSheets.filter((s) => s.id !== sheetId));
    showAlert("success", "🗑️ Sheet deleted");
  };

  // Rename saved sheet
  const renameSavedSheet = (sheetId, newName) => {
    setSavedSheets(
      savedSheets.map((s) =>
        s.id === sheetId ? { ...s, name: newName, updatedAt: Date.now() } : s,
      ),
    );
    showAlert("success", "✏️ Sheet renamed");
  };

  // Export sheet as JSON
  const exportSheet = (sheet) => {
    const dataStr = JSON.stringify(sheet, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${sheet.name}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showAlert("success", `📥 Exported "${sheet.name}"`);
  };

  // Import sheet from file
  const importSheet = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const sheet = JSON.parse(e.target.result);
        if (sheet.name && sheet.tasks) {
          setSavedSheets([
            ...savedSheets,
            { ...sheet, id: Date.now().toString(), updatedAt: Date.now() },
          ]);
          showAlert("success", `📤 Imported "${sheet.name}"`);
        } else {
          showAlert("error", "Invalid sheet file format");
        }
      } catch (err) {
        showAlert("error", "Failed to import sheet");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  // Sort / filter
  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev?.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const sortedTasks = [...tasks].map((t, i) => ({ ...t, originalIndex: i }));
  if (sortConfig) {
    sortedTasks.sort((a, b) => {
      const [va, vb] = [a[sortConfig.key] ?? "", b[sortConfig.key] ?? ""];
      if (va < vb) return sortConfig.direction === "asc" ? -1 : 1;
      if (va > vb) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }

  const filteredTasks = sortedTasks.filter((t) => {
    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match = [
        "title",
        "priority",
        "status",
        "assignee",
        "assigneeEmail",
        "notes",
      ].some((k) => (t[k] ?? "").toLowerCase().includes(q));
      if (!match) return false;
    }
    // Status filter
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    // Priority filter
    if (filterPriority !== "all" && t.priority !== filterPriority) return false;
    return true;
  });

  // Notification helpers
  const showAlert = (type, text) => {
    setNotifStatus({ type, text });
    setTimeout(() => setNotifStatus({ type: "", text: "" }), 4000);
  };

  const triggerEmailNotif = async (task) => {
    if (!task.assigneeEmail) {
      showAlert(
        "error",
        `📧 No email address for "${task.title || "this task"}"`,
      );
      return;
    }
    showAlert("info", `📧 Sending email to ${task.assigneeEmail}…`);
    const res = await sendEmailJSNotification(emailConfig, {
      ...task,
      sheetName: activeSheetName,
    });
    if (res.success) {
      showAlert("success", res.message);
      showBrowserNotification(
        "Task Notification Sent",
        `Reminded ${task.assignee} about: ${task.title}`,
      );
    } else {
      showAlert("error", res.message);
    }
  };

  const triggerWhatsApp = (task) => {
    if (!task.phone) {
      showAlert(
        "error",
        `📱 No WhatsApp number for "${task.title || "this task"}"`,
      );
      return;
    }
    window.open(getWhatsAppUrl(task.phone, task), "_blank");
    showAlert(
      "success",
      `📱 Opened WhatsApp for ${task.assignee || "Assignee"}!`,
    );
  };

  // Statistics
  const today = new Date().setHours(0, 0, 0, 0);
  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.status === "Done").length,
    inProgress: tasks.filter((t) => t.status === "In Progress").length,
    todo: tasks.filter((t) => t.status === "Todo").length,
    high: tasks.filter((t) => t.priority === "High" && t.status !== "Done")
      .length,
    overdue: tasks.filter(
      (t) => t.deadline && t.status !== "Done" && new Date(t.deadline) < today,
    ).length,
  };

  // Priority/status badge colors
  const priorityColor = {
    High: "bg-red-100 text-red-700 border-red-200",
    Medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
    Low: "bg-green-100 text-green-700 border-green-200",
  };
  const statusColor = {
    Done: "bg-emerald-100 text-emerald-700 border-emerald-200",
    "In Progress": "bg-blue-100 text-blue-700 border-blue-200",
    Todo: "bg-gray-100 text-gray-600 border-gray-200",
  };

  // Sheet rename
  const startRenameSheet = (name) => {
    setRenamingSheet(name);
    setRenameValue(name);
  };
  const saveRenameSheet = () => {
    if (renameValue.trim() && renameValue !== renamingSheet)
      onRenameSheet(renamingSheet, renameValue.trim());
    setRenamingSheet(null);
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery("");
    setFilterStatus("all");
    setFilterPriority("all");
  };

  return (
    <div
      className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen"
      ref={containerRef}
    >
      {/* Main Container */}
      <div className="max-w-[1600px] mx-auto p-4 md:p-6">
        {/* Stats Row - Modern Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all group">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl group-hover:scale-105 transition-transform">
                <ListTodo className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {stats.total}
                </div>
                <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                  Total Tasks
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all group">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-xl group-hover:scale-105 transition-transform">
                <CheckSquare className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {stats.completed}
                </div>
                <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                  Completed
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all group">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl group-hover:scale-105 transition-transform">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {stats.inProgress}
                </div>
                <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                  In Progress
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all group">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-100 text-amber-600 rounded-xl group-hover:scale-105 transition-transform">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {stats.todo}
                </div>
                <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                  Pending
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all group">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-100 text-red-600 rounded-xl group-hover:scale-105 transition-transform">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {stats.overdue}
                </div>
                <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                  Overdue
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all group">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-purple-100 text-purple-600 rounded-xl group-hover:scale-105 transition-transform">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">
                  {stats.high}
                </div>
                <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                  High Priority
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Notification Banner - Animated */}
        {notifStatus.text && (
          <div
            className={`p-4 mb-5 rounded-2xl flex items-center gap-3 text-sm shadow-lg animate-slideDown ${
              notifStatus.type === "success"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : notifStatus.type === "error"
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
            }`}
            role="alert"
          >
            {notifStatus.type === "success" && (
              <CheckSquare className="w-5 h-5 flex-shrink-0" />
            )}
            {notifStatus.type === "error" && (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            {notifStatus.type === "info" && (
              <RefreshCw className="w-5 h-5 flex-shrink-0 animate-spin" />
            )}
            <span className="font-medium">{notifStatus.text}</span>
          </div>
        )}

        {/* Main Spreadsheet Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden relative">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={addRow}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl flex items-center gap-2 transition-all shadow-sm hover:shadow-md active:scale-95"
              >
                <Plus className="w-4 h-4" /> Add Task
              </button>
              {selectedRows.length > 0 && (
                <button
                  onClick={deleteSelected}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl flex items-center gap-2 transition-all shadow-sm hover:shadow-md active:scale-95"
                >
                  <Trash2 className="w-4 h-4" /> Delete ({selectedRows.length})
                </button>
              )}
              <button
                onClick={saveCurrentSheet}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl flex items-center gap-2 transition-all shadow-sm hover:shadow-md active:scale-95"
              >
                <Save className="w-4 h-4" /> Save
              </button>
              <button
                onClick={() => setShowSavedSheets(!showSavedSheets)}
                className={`px-4 py-2 text-sm font-medium rounded-xl flex items-center gap-2 transition-all shadow-sm hover:shadow-md active:scale-95 ${
                  showSavedSheets
                    ? "bg-indigo-600 text-white hover:bg-indigo-700"
                    : "bg-gray-600 text-white hover:bg-gray-700"
                }`}
              >
                <FolderOpen className="w-4 h-4" /> Sheets
              </button>
              {isDirty && (
                <span className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200 font-medium flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Unsaved
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Status Filter */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 rounded-xl text-sm border border-gray-300 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Filter by status"
              >
                <option value="all">All Status</option>
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>

              {/* Priority Filter */}
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="px-3 py-2 rounded-xl text-sm border border-gray-300 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Filter by priority"
              >
                <option value="all">All Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks…"
                  className="pl-10 pr-10 py-2 rounded-xl text-sm border border-gray-300 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-48 md:w-64 transition-all"
                  aria-label="Search tasks"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                {(searchQuery ||
                  filterStatus !== "all" ||
                  filterPriority !== "all") && (
                  <button
                    onClick={clearFilters}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Clear filters"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Saved Sheets Modal */}
          {showSavedSheets && (
            <div className="absolute z-50 mt-2 w-[90vw] max-w-[540px] right-4 shadow-2xl">
              <SavedSheetsManager
                sheets={savedSheets}
                onLoadSheet={loadSavedSheet}
                onDeleteSheet={deleteSavedSheet}
                onRenameSheet={renameSavedSheet}
                onExportSheet={exportSheet}
                onImportSheet={importSheet}
              />
            </div>
          )}

          {/* Spreadsheet Grid */}
          <div
            className="overflow-auto"
            style={{ maxHeight: "55vh" }}
            role="table"
            aria-label="Task spreadsheet"
          >
            <table className="border-collapse w-full text-sm">
              <colgroup>
                <col style={{ width: "40px" }} />
                <col style={{ width: "45px" }} />
                {COLUMNS.map((col) => (
                  <col key={col.key} style={{ width: col.width }} />
                ))}
                <col style={{ width: "130px" }} />
              </colgroup>

              {/* Header */}
              <thead className="sticky top-0 z-30 bg-gray-100/95 backdrop-blur-sm">
                <tr className="border-b-2 border-gray-300">
                  <th className="p-2 text-center border-r border-gray-200">
                    <input
                      type="checkbox"
                      checked={
                        tasks.length > 0 && selectedRows.length === tasks.length
                      }
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300 w-4 h-4 cursor-pointer"
                      aria-label="Select all tasks"
                    />
                  </th>
                  <th className="p-2 text-center border-r border-gray-200 text-gray-600 text-xs font-semibold uppercase tracking-wider">
                    #
                  </th>
                  {COLUMNS.map((col) => (
                    <th
                      key={col.key}
                      onClick={() => handleSort(col.key)}
                      className="px-3 py-2 text-left border-r border-gray-200 text-gray-600 text-xs font-semibold uppercase tracking-wider cursor-pointer select-none group hover:bg-gray-200/50 transition-colors"
                      role="columnheader"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="flex items-center gap-1.5">
                          {col.icon && (
                            <col.icon className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600" />
                          )}
                          {col.label}
                        </span>
                        <ArrowUpDown className="w-3 h-3 text-gray-400 group-hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </th>
                  ))}
                  <th className="px-3 py-2 text-center bg-gray-100/95 text-gray-600 text-xs font-semibold uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>

              {/* Body */}
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td
                      colSpan={COLUMNS.length + 3}
                      className="text-center py-20 text-gray-500"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <ListTodo className="w-12 h-12 text-gray-300" />
                        {searchQuery ||
                        filterStatus !== "all" ||
                        filterPriority !== "all" ? (
                          <p className="font-medium">No matching tasks found</p>
                        ) : (
                          <p className="font-medium">No tasks yet</p>
                        )}
                        <p className="text-sm text-gray-400">
                          {searchQuery ||
                          filterStatus !== "all" ||
                          filterPriority !== "all"
                            ? "Try adjusting your filters"
                            : 'Click "Add Task" to get started'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => {
                    const actualIdx = task.originalIndex;
                    const isSelected = selectedRows.includes(actualIdx);
                    const isOverdue =
                      task.deadline &&
                      task.status !== "Done" &&
                      new Date(task.deadline) < today;

                    return (
                      <tr
                        key={task.id}
                        className={`hover:bg-gray-50/80 transition-colors ${
                          isSelected ? "bg-blue-50/60" : ""
                        } ${isOverdue ? "bg-red-50/40" : ""}`}
                        role="row"
                      >
                        <td className="p-2 text-center border-r border-gray-100">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectRow(actualIdx)}
                            className="rounded border-gray-300 w-4 h-4 cursor-pointer"
                            aria-label={`Select task ${actualIdx + 1}`}
                          />
                        </td>
                        <td className="p-2 text-center border-r border-gray-100 text-gray-500 text-xs font-mono">
                          {actualIdx + 1}
                        </td>
                        {COLUMNS.map((col) => {
                          const isActive =
                            activeCell?.rowIndex === actualIdx &&
                            activeCell?.colKey === col.key;
                          const isEditing =
                            editingCell?.rowIndex === actualIdx &&
                            editingCell?.colKey === col.key;
                          const raw = task[col.key] ?? "";

                          let display = raw;
                          if (!isEditing) {
                            if (col.key === "priority" && raw) {
                              display = (
                                <span
                                  className={`px-2.5 py-1 rounded-full text-xs font-medium border ${priorityColor[raw]}`}
                                >
                                  {raw}
                                </span>
                              );
                            } else if (col.key === "status" && raw) {
                              display = (
                                <span
                                  className={`px-2.5 py-1 rounded-full text-xs font-medium border ${statusColor[raw]}`}
                                >
                                  {raw}
                                </span>
                              );
                            } else if (
                              col.key === "deadline" &&
                              raw &&
                              isOverdue
                            ) {
                              display = (
                                <span className="flex items-center gap-1.5 text-red-600 font-medium">
                                  <AlertCircle className="w-3.5 h-3.5" />
                                  {raw}
                                </span>
                              );
                            } else if (col.key === "deadline" && raw) {
                              display = (
                                <span className="text-gray-600">{raw}</span>
                              );
                            }
                          }

                          return (
                            <td
                              key={col.key}
                              onClick={() =>
                                setActiveCell({
                                  rowIndex: actualIdx,
                                  colKey: col.key,
                                })
                              }
                              onDoubleClick={() =>
                                startEditing(actualIdx, col.key)
                              }
                              className={`px-3 py-2 border-r border-gray-100 text-gray-700 cursor-cell transition-colors ${
                                isActive ? "bg-blue-100/70 shadow-inner" : ""
                              } ${isEditing ? "p-0" : ""}`}
                              role="cell"
                            >
                              {isEditing ? (
                                col.type === "select" ? (
                                  <select
                                    ref={editInputRef}
                                    value={editValue}
                                    onChange={(e) =>
                                      setEditValue(e.target.value)
                                    }
                                    onBlur={saveEdit}
                                    className="w-full h-full px-3 py-2 bg-white border-none outline-none text-gray-800 text-sm focus:ring-2 focus:ring-blue-400 rounded"
                                    aria-label={`Edit ${col.label}`}
                                  >
                                    {col.options.map((o) => (
                                      <option key={o} value={o}>
                                        {o}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <input
                                    ref={editInputRef}
                                    type={col.type}
                                    value={editValue}
                                    onChange={(e) =>
                                      setEditValue(e.target.value)
                                    }
                                    onBlur={saveEdit}
                                    placeholder={col.placeholder}
                                    className="w-full h-full px-3 py-2 bg-white border-none outline-none text-gray-800 text-sm focus:ring-2 focus:ring-blue-400 rounded"
                                    aria-label={`Edit ${col.label}`}
                                  />
                                )
                              ) : (
                                display
                              )}
                            </td>
                          );
                        })}
                        <td className="px-2 py-2 text-center">
                          <div className="flex justify-center gap-1">
                            <button
                              onClick={() => triggerEmailNotif(task)}
                              title="Send email notification"
                              className="p-2 rounded-lg bg-gray-100 hover:bg-blue-100 text-gray-600 hover:text-blue-600 transition-all hover:shadow-sm"
                              aria-label={`Send email notification for ${task.title || "task"}`}
                            >
                              <Mail className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => triggerWhatsApp(task)}
                              title="Send WhatsApp message"
                              className="p-2 rounded-lg bg-gray-100 hover:bg-green-100 text-gray-600 hover:text-green-600 transition-all hover:shadow-sm"
                              aria-label={`Send WhatsApp message for ${task.title || "task"}`}
                            >
                              <PhoneCall className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => duplicateRow(actualIdx)}
                              title="Duplicate task"
                              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 transition-all hover:shadow-sm"
                              aria-label={`Duplicate task ${task.title || "task"}`}
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Sheet Tabs Bar */}
          <div className="flex items-center gap-1 px-3 py-2.5 bg-gray-50/90 border-t border-gray-200 overflow-x-auto">
            {externalSheets.map((sheet) => {
              const isActive = activeSheetName === sheet;
              const isRenaming = renamingSheet === sheet;

              return (
                <div
                  key={sheet}
                  onClick={() => !isRenaming && onChangeActiveSheet(sheet)}
                  onDoubleClick={() => startRenameSheet(sheet)}
                  className={`relative flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl cursor-pointer transition-all select-none whitespace-nowrap ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-white text-gray-600 hover:bg-gray-200 border border-gray-300"
                  }`}
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                >
                  {isRenaming ? (
                    <input
                      type="text"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onBlur={saveRenameSheet}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveRenameSheet();
                        if (e.key === "Escape") setRenamingSheet(null);
                      }}
                      autoFocus
                      className="bg-white border-2 border-blue-500 text-gray-800 text-sm px-2 py-0.5 rounded w-28 outline-none focus:ring-2 focus:ring-blue-300"
                      aria-label="Rename sheet"
                    />
                  ) : (
                    <span className="truncate max-w-[120px]">{sheet}</span>
                  )}

                  {externalSheets.length > 1 && !isRenaming && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (
                          window.confirm(
                            `Delete sheet "${sheet}" and all its tasks?`,
                          )
                        )
                          onDeleteSheet(sheet);
                      }}
                      className={`p-0.5 rounded-full hover:bg-black/10 transition-colors ${
                        isActive
                          ? "text-white/80 hover:text-white"
                          : "text-gray-400 hover:text-gray-600"
                      }`}
                      aria-label={`Delete sheet ${sheet}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}

            <button
              onClick={onAddSheet}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-gray-100 border border-gray-300 text-blue-600 text-sm font-medium transition-all whitespace-nowrap shadow-sm hover:shadow"
              aria-label="Create new sheet"
            >
              <Plus className="w-4 h-4" /> New Sheet
            </button>

            <div className="flex-1" />
            <span className="text-xs text-gray-400 whitespace-nowrap px-2 hidden md:block">
              💡 Double-click tab to rename • {tasks.length} tasks
            </span>
          </div>
        </div>
      </div>

      {/* CSS for animations */}
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 8px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
      `}</style>
    </div>
  );
}
