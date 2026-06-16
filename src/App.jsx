import React, { useState, useEffect } from "react";
import LockScreen from "./components/LockScreen";
import Spreadsheet from "./components/Spreadsheet";
import SettingsModal from "./components/SettingsModal";
import { isPasswordSetup } from "./utils/crypto";
import {
  requestNotificationPermission,
  showBrowserNotification,
} from "./utils/notifications";
import {
  LayoutGrid,
  Settings,
  Lock,
  HelpCircle,
  RefreshCw,
  Layers,
  X,
  Sparkles,
  FileSpreadsheet,
  Bell,
  Shield,
  Download,
  Upload,
  Zap,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const LOCAL_STORAGE_KEY = "task_tracker_sheets_data";
const EMAIL_CONFIG_KEY = "task_tracker_email_config";

const DEFAULT_SHEETS = {
  "Sheet 1": [
    {
      id: "task-1",
      title: "Configure EmailJS in settings",
      priority: "High",
      status: "Todo",
      deadline: new Date(Date.now() + 86400000).toISOString().split("T")[0],
      assignee: "Self",
      assigneeEmail: "",
      phone: "",
      notes:
        "Click Settings → Email tab to input service ID, template ID, and public key",
    },
    {
      id: "task-2",
      title: "Test spreadsheet grid inline editing",
      priority: "Medium",
      status: "In Progress",
      deadline: "",
      assignee: "Team Member",
      assigneeEmail: "member@gmail.com",
      phone: "+919999999999",
      notes: "Double-click this cell to edit. Use Arrow keys to move around!",
    },
  ],
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sheetsData, setSheetsData] = useState(DEFAULT_SHEETS);
  const [activeSheetName, setActiveSheetName] = useState("Sheet 1");
  const [emailConfig, setEmailConfig] = useState({
    serviceId: "",
    templateId: "",
    publicKey: "",
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState({
    type: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load configuration and sheets from Local Storage on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);

      // 1. Authenticate immediately if passcode setup is disabled
      const hasAuth = isPasswordSetup();
      if (!hasAuth) {
        setIsAuthenticated(false);
      }

      // 2. Load sheets data
      const storedData = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (storedData) {
        try {
          const parsed = JSON.parse(storedData);
          if (Object.keys(parsed).length > 0) {
            setSheetsData(parsed);
            setActiveSheetName(Object.keys(parsed)[0]);
          }
        } catch (err) {
          console.error("Failed to parse stored sheets data:", err);
        }
      }

      // 3. Load EmailJS config
      const storedEmail = localStorage.getItem(EMAIL_CONFIG_KEY);
      if (storedEmail) {
        try {
          setEmailConfig(JSON.parse(storedEmail));
        } catch (err) {
          console.error("Failed to parse email config:", err);
        }
      }

      // 4. Request Browser Notifications permissions
      const permission = await requestNotificationPermission();
      if (permission === "granted") {
        setNotificationStatus({
          type: "success",
          message: "✅ Notifications enabled. You'll receive deadline alerts!",
        });
        setTimeout(
          () => setNotificationStatus({ type: "", message: "" }),
          5000,
        );
      }

      setIsLoading(false);
    };

    loadData();
  }, []);

  // Save sheets data to Local Storage whenever it changes
  const updateSheetsData = (newData) => {
    setSheetsData(newData);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newData));
  };

  // Automated background scanner for task deadlines
  useEffect(() => {
    if (!isAuthenticated) return;

    const alertedTasks = new Set();

    const scanDeadlines = () => {
      const now = new Date();
      const today = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
      ).getTime();
      const tomorrow = today + 86400000;

      Object.entries(sheetsData).forEach(([sheetName, tasks]) => {
        tasks.forEach((task) => {
          if (!task.deadline || task.status === "Done") return;
          if (alertedTasks.has(task.id)) return;

          const taskDeadline = new Date(task.deadline).getTime();

          if (taskDeadline <= tomorrow) {
            alertedTasks.add(task.id);
            const timeDiff = taskDeadline - today;
            let timeMessage = "";

            if (taskDeadline < today) {
              timeMessage = `is OVERDUE (due ${task.deadline})`;
            } else if (taskDeadline === today) {
              timeMessage = `is due TODAY!`;
            } else {
              timeMessage = `is due TOMORROW (${task.deadline})`;
            }

            const title = `⏰ Task Deadline: ${task.title || "Untitled"}`;
            const message = `Sheet: "${sheetName}" | Assigned to: ${task.assignee || "Unassigned"} ${timeMessage}`;

            showBrowserNotification(title, message);
          }
        });
      });
    };

    scanDeadlines();
    const intervalId = setInterval(scanDeadlines, 60000);
    return () => clearInterval(intervalId);
  }, [sheetsData, isAuthenticated]);

  const handleUnlock = () => {
    setIsAuthenticated(true);
  };

  const handleLock = () => {
    setIsAuthenticated(false);
  };

  const handleAddSheet = () => {
    let baseName = "Sheet";
    let counter = 1;
    while (sheetsData[`${baseName} ${counter}`]) {
      counter++;
    }
    const newName = `${baseName} ${counter}`;
    const updated = {
      ...sheetsData,
      [newName]: [],
    };
    updateSheetsData(updated);
    setActiveSheetName(newName);
  };

  const handleDeleteSheet = (sheetName) => {
    if (Object.keys(sheetsData).length <= 1) return;

    const updated = { ...sheetsData };
    delete updated[sheetName];
    updateSheetsData(updated);

    if (activeSheetName === sheetName) {
      setActiveSheetName(Object.keys(updated)[0]);
    }
  };

  const handleRenameSheet = (oldName, newName) => {
    if (!newName.trim() || sheetsData[newName]) return;

    const updated = {};
    Object.keys(sheetsData).forEach((key) => {
      if (key === oldName) {
        updated[newName] = sheetsData[oldName];
      } else {
        updated[key] = sheetsData[key];
      }
    });

    updateSheetsData(updated);
    if (activeSheetName === oldName) {
      setActiveSheetName(newName);
    }
  };

  const handleUpdateTasks = (updatedTasks) => {
    const updated = {
      ...sheetsData,
      [activeSheetName]: updatedTasks,
    };
    updateSheetsData(updated);
  };

  const handleSaveEmailConfig = (config) => {
    setEmailConfig(config);
    localStorage.setItem(EMAIL_CONFIG_KEY, JSON.stringify(config));
  };

  const handleResetAll = () => {
    if (
      window.confirm(
        "⚠️ This will permanently delete ALL data including sheets, tasks, and settings. This cannot be undone! Are you sure?",
      )
    ) {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      localStorage.removeItem(EMAIL_CONFIG_KEY);
      localStorage.removeItem("task_tracker_auth_hash");
      localStorage.removeItem("task_tracker_auth_enabled");

      setSheetsData(DEFAULT_SHEETS);
      setActiveSheetName("Sheet 1");
      setEmailConfig({ serviceId: "", templateId: "", publicKey: "" });
      setIsAuthenticated(false);
      window.location.reload();
    }
  };

  const handleImportData = (parsedData) => {
    if (typeof parsedData === "object" && parsedData !== null) {
      const keys = Object.keys(parsedData);
      if (keys.length > 0 && Array.isArray(parsedData[keys[0]])) {
        updateSheetsData(parsedData);
        setActiveSheetName(keys[0]);
        setNotificationStatus({
          type: "success",
          message: `✅ Successfully imported ${keys.length} sheet(s)!`,
        });
        setTimeout(
          () => setNotificationStatus({ type: "", message: "" }),
          3000,
        );
      } else {
        setNotificationStatus({
          type: "error",
          message:
            "❌ Invalid data structure. The file must contain spreadsheet tabs.",
        });
        setTimeout(
          () => setNotificationStatus({ type: "", message: "" }),
          4000,
        );
      }
    }
  };

  if (!isAuthenticated) {
    return <LockScreen onUnlock={handleUnlock} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200">
      {/* Notification Banner */}
      {notificationStatus.message && (
        <div
          className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-2xl shadow-lg flex items-center gap-3 text-sm font-medium transition-all animate-slideDown ${
            notificationStatus.type === "success"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {notificationStatus.type === "success" ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span>{notificationStatus.message}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo Section */}
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md shadow-blue-200">
              <LayoutGrid className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                SheetsTask
                <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-blue-200">
                  SPA
                </span>
              </h1>
              <p className="text-[11px] text-gray-500 font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Serverless task manager with smart notifications
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Status indicator */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full text-xs text-emerald-700 font-medium">
              <Bell className="w-3.5 h-3.5" />
              <span>Alerts active</span>
            </div>

            {/* Help Button */}
            <button
              onClick={() => setShowHelp(!showHelp)}
              className={`p-2.5 rounded-xl border transition-all ${
                showHelp
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "bg-white border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300"
              }`}
              aria-label="Toggle help"
              title="Help / Guide"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Settings Button */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl text-gray-600 hover:text-gray-800 transition-all flex items-center gap-2 shadow-sm"
              aria-label="Open settings"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
              <span className="text-xs font-semibold hidden md:inline">
                Settings
              </span>
            </button>

            {/* Lock Button */}
            <button
              onClick={handleLock}
              className="p-2.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-xl text-indigo-600 hover:text-indigo-700 transition-all flex items-center gap-2 shadow-sm"
              aria-label="Lock screen"
              title="Lock Dashboard"
            >
              <Lock className="w-4 h-4" />
              <span className="text-xs font-semibold hidden md:inline">
                Lock
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full">
        {/* Help Panel */}
        {showHelp && (
          <div className="mb-6 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl shadow-sm relative">
            <button
              onClick={() => setShowHelp(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-white/70 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close help"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-2 mb-4">
              <Layers className="w-5 h-5 text-blue-600" />
              Getting Started Guide
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white/80 p-4 rounded-xl border border-blue-100">
                <div className="flex items-center gap-2 text-blue-700 font-semibold mb-2">
                  <FileSpreadsheet className="w-4 h-4" />
                  Sheets Database
                </div>
                <p className="text-gray-600 text-xs leading-relaxed">
                  All data is saved in your browser's localStorage. No servers
                  store your data. Use <strong>Settings → Data</strong> to
                  backup regularly.
                </p>
              </div>

              <div className="bg-white/80 p-4 rounded-xl border border-blue-100">
                <div className="flex items-center gap-2 text-emerald-700 font-semibold mb-2">
                  <Bell className="w-4 h-4" />
                  Smart Notifications
                </div>
                <p className="text-gray-600 text-xs leading-relaxed">
                  Browser-based timer scans deadlines every 60 seconds. You'll
                  get alerted 24 hours before a task is due. Click "Allow" on
                  notification prompts.
                </p>
              </div>

              <div className="bg-white/80 p-4 rounded-xl border border-blue-100">
                <div className="flex items-center gap-2 text-purple-700 font-semibold mb-2">
                  <Zap className="w-4 h-4" />
                  Integrations
                </div>
                <p className="text-gray-600 text-xs leading-relaxed">
                  Send WhatsApp messages and EmailJS notifications directly from
                  task rows. Configure EmailJS in{" "}
                  <strong>Settings → Email</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Spreadsheet Component */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          <Spreadsheet
            sheets={Object.keys(sheetsData)}
            activeSheetName={activeSheetName}
            tasks={sheetsData[activeSheetName] || []}
            onAddSheet={handleAddSheet}
            onDeleteSheet={handleDeleteSheet}
            onRenameSheet={handleRenameSheet}
            onChangeActiveSheet={(name) => setActiveSheetName(name)}
            onUpdateTasks={handleUpdateTasks}
            emailConfig={emailConfig}
          />
        </div>

        {/* Footer Stats */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              {Object.keys(sheetsData).length} sheets
            </span>
            <span className="flex items-center gap-1">
              <LayoutGrid className="w-3.5 h-3.5" />
              {sheetsData[activeSheetName]?.length || 0} tasks
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-emerald-600">
              <Shield className="w-3.5 h-3.5" />
              Local storage
            </span>
            <span className="w-px h-4 bg-gray-300"></span>
            <span>Last saved: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 px-6 text-center border-t border-gray-200 bg-white/60 text-xs text-gray-500 font-medium">
        <p>
          &copy; {new Date().getFullYear()} SheetsTask SPA • Built with React &
          Tailwind CSS
        </p>
      </footer>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal
          onClose={() => setIsSettingsOpen(false)}
          emailConfig={emailConfig}
          onSaveEmailConfig={handleSaveEmailConfig}
          onResetAll={handleResetAll}
          allSheetsData={sheetsData}
          onImportData={handleImportData}
        />
      )}
    </div>
  );
}
