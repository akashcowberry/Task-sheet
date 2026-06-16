import React, { useState } from 'react';
import { X, Key, Mail, ShieldAlert, Download, Upload, AlertTriangle, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { setupMasterPassword, verifyPassword } from '../utils/crypto';
import { sendEmailJSNotification } from '../utils/notifications';

export default function SettingsModal({ onClose, emailConfig, onSaveEmailConfig, onResetAll, allSheetsData, onImportData }) {
  const [activeTab, setActiveTab] = useState('notifications');
  
  // Security settings state
  const [currentPasscode, setCurrentPasscode] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmNewPasscode, setConfirmNewPasscode] = useState('');
  const [showPasscodes, setShowPasscodes] = useState(false);
  const [securityMessage, setSecurityMessage] = useState({ type: '', text: '' });

  // Email config state
  const [serviceId, setServiceId] = useState(emailConfig.serviceId || '');
  const [templateId, setTemplateId] = useState(emailConfig.templateId || '');
  const [publicKey, setPublicKey] = useState(emailConfig.publicKey || '');
  const [testEmail, setTestEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState({ type: '', text: '' });
  const [sendingTest, setSendingTest] = useState(false);

  // Reset and Data state
  const [resetConfirmation, setResetConfirmation] = useState('');
  const [isResetValid, setIsResetValid] = useState(false);

  const handleSaveEmail = (e) => {
    e.preventDefault();
    onSaveEmailConfig({ serviceId, templateId, publicKey });
    setEmailStatus({ type: 'success', text: 'Email credentials saved successfully!' });
    setTimeout(() => setEmailStatus({ type: '', text: '' }), 3000);
  };

  const handleTestEmail = async (e) => {
    e.preventDefault();
    if (!serviceId || !templateId || !publicKey || !testEmail) {
      setEmailStatus({ type: 'error', text: 'Please complete credentials and enter a test Gmail.' });
      return;
    }

    setSendingTest(true);
    setEmailStatus({ type: 'info', text: 'Sending test email...' });

    const dummyTask = {
      title: 'Vercel Deployment Test Task',
      priority: 'High',
      deadline: new Date().toLocaleDateString(),
      notes: 'This is a test task to verify that EmailJS integration is working perfectly!',
      assignee: 'Task Tracker User',
      assigneeEmail: testEmail,
      status: 'In Progress',
      sheetName: 'Settings Test'
    };

    const res = await sendEmailJSNotification({ serviceId, templateId, publicKey }, dummyTask);
    
    if (res.success) {
      setEmailStatus({ type: 'success', text: res.message });
    } else {
      setEmailStatus({ type: 'error', text: res.message });
    }
    setSendingTest(false);
  };

  const handleChangePasscode = async (e) => {
    e.preventDefault();
    setSecurityMessage({ type: '', text: '' });

    if (!newPasscode || newPasscode.length < 4) {
      setSecurityMessage({ type: 'error', text: 'New passcode must be at least 4 characters.' });
      return;
    }

    if (newPasscode !== confirmNewPasscode) {
      setSecurityMessage({ type: 'error', text: 'New passcodes do not match.' });
      return;
    }

    const isValid = await verifyPassword(currentPasscode);
    if (!isValid) {
      setSecurityMessage({ type: 'error', text: 'Current passcode is incorrect.' });
      return;
    }

    await setupMasterPassword(newPasscode);
    setSecurityMessage({ type: 'success', text: 'Passcode updated successfully!' });
    setCurrentPasscode('');
    setNewPasscode('');
    setConfirmNewPasscode('');
    setTimeout(() => setSecurityMessage({ type: '', text: '' }), 3000);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(allSheetsData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `task-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (e) => {
    const fileReader = new FileReader();
    const file = e.target.files[0];
    if (!file) return;

    fileReader.onload = (event) => {
      try {
        const parsedData = JSON.parse(event.target.result);
        if (typeof parsedData === 'object' && parsedData !== null) {
          onImportData(parsedData);
          alert('Data imported successfully!');
        } else {
          alert('Invalid file format. Make sure it is a valid backup JSON file.');
        }
      } catch (err) {
        alert('Error parsing file: ' + err.message);
      }
    };
    fileReader.readAsText(file);
  };

  const handleResetCheck = (val) => {
    setResetConfirmation(val);
    setIsResetValid(val.trim().toLowerCase() === 'reset tracker');
  };

  const handleResetAction = () => {
    if (isResetValid) {
      onResetAll();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl glass-panel rounded-2xl border border-white/10 shadow-premium overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="text-lg font-display font-bold text-white">System Settings</span>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Tabs Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-48 bg-slate-950/40 border-r border-white/5 p-3 flex flex-col gap-1">
            <button
              onClick={() => setActiveTab('notifications')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide flex items-center gap-2 transition-all ${
                activeTab === 'notifications' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Mail className="w-4 h-4" />
              EMAIL NOTIFICATIONS
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide flex items-center gap-2 transition-all ${
                activeTab === 'security' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Key className="w-4 h-4" />
              SECURITY & PASSWORD
            </button>
            <button
              onClick={() => setActiveTab('data')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide flex items-center gap-2 transition-all ${
                activeTab === 'data' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Download className="w-4 h-4" />
              DATA BACKUP & IMPORT
            </button>
            <button
              onClick={() => setActiveTab('danger')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide flex items-center gap-2 transition-all ${
                activeTab === 'danger' 
                  ? 'bg-rose-950/30 text-rose-400 border border-rose-950/50' 
                  : 'text-rose-400 hover:bg-rose-500/10'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              DANGER ZONE
            </button>
          </div>

          {/* Settings Panels */}
          <div className="flex-1 p-6 overflow-y-auto bg-slate-900/10">
            {/* NOTIFICATIONS TAB */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-1">EmailJS Configuration</h3>
                  <p className="text-xs text-slate-400">
                    Set up direct client-side email alerts for task deadlines using <a href="https://www.emailjs.com" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">EmailJS (free account)</a>.
                  </p>
                </div>

                <form onSubmit={handleSaveEmail} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Service ID</label>
                      <input 
                        type="text" 
                        value={serviceId} 
                        onChange={(e) => setServiceId(e.target.value)} 
                        placeholder="service_xxxxxxxx" 
                        className="w-full px-3 py-2 rounded-lg glass-input text-sm text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Template ID</label>
                      <input 
                        type="text" 
                        value={templateId} 
                        onChange={(e) => setTemplateId(e.target.value)} 
                        placeholder="template_xxxxxxxx" 
                        className="w-full px-3 py-2 rounded-lg glass-input text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Public Key</label>
                    <input 
                      type="text" 
                      value={publicKey} 
                      onChange={(e) => setPublicKey(e.target.value)} 
                      placeholder="user_xxxxxxxx or xxxxxxxxxxxxxx" 
                      className="w-full px-3 py-2 rounded-lg glass-input text-sm text-white"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-semibold text-white transition-colors"
                  >
                    Save Credentials
                  </button>
                </form>

                <div className="h-px bg-white/5 my-4" />

                {/* Test email send */}
                <form onSubmit={handleTestEmail} className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase">Test Connection</h4>
                  <div className="flex gap-2">
                    <input 
                      type="email" 
                      value={testEmail} 
                      onChange={(e) => setTestEmail(e.target.value)} 
                      placeholder="your.gmail@gmail.com" 
                      className="flex-1 px-3 py-2 rounded-lg glass-input text-sm text-white"
                    />
                    <button 
                      type="submit"
                      disabled={sendingTest}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-white rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      {sendingTest ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        'Send Test Email'
                      )}
                    </button>
                  </div>
                </form>

                {emailStatus.text && (
                  <div className={`p-3 rounded-lg text-xs ${
                    emailStatus.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' :
                    emailStatus.type === 'error' ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400' :
                    'bg-indigo-500/10 border border-indigo-500/30 text-indigo-400'
                  }`}>
                    {emailStatus.text}
                  </div>
                )}
              </div>
            )}

            {/* SECURITY TAB */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-1">Passcode Management</h3>
                  <p className="text-xs text-slate-400">
                    Update your Master Passcode below to protect the dashboard interface.
                  </p>
                </div>

                <form onSubmit={handleChangePasscode} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Current Passcode</label>
                    <div className="relative">
                      <input 
                        type={showPasscodes ? 'text' : 'password'} 
                        value={currentPasscode} 
                        onChange={(e) => setCurrentPasscode(e.target.value)} 
                        placeholder="••••••••" 
                        className="w-full px-3 py-2 rounded-lg glass-input text-sm text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasscodes(!showPasscodes)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                      >
                        {showPasscodes ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">New Passcode</label>
                      <input 
                        type={showPasscodes ? 'text' : 'password'} 
                        value={newPasscode} 
                        onChange={(e) => setNewPasscode(e.target.value)} 
                        placeholder="At least 4 chars" 
                        className="w-full px-3 py-2 rounded-lg glass-input text-sm text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Confirm New Passcode</label>
                      <input 
                        type={showPasscodes ? 'text' : 'password'} 
                        value={confirmNewPasscode} 
                        onChange={(e) => setConfirmNewPasscode(e.target.value)} 
                        placeholder="Repeat passcode" 
                        className="w-full px-3 py-2 rounded-lg glass-input text-sm text-white"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-semibold text-white transition-colors"
                  >
                    Change Passcode
                  </button>
                </form>

                {securityMessage.text && (
                  <div className={`p-3 rounded-lg text-xs ${
                    securityMessage.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
                  }`}>
                    {securityMessage.text}
                  </div>
                )}
              </div>
            )}

            {/* DATA TAB */}
            {activeTab === 'data' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-1">Local Database Backup</h3>
                  <p className="text-xs text-slate-400">
                    Export your sheets data to a JSON backup file on your computer, or import a previously exported backup.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Export Box */}
                  <div className="p-4 rounded-xl border border-white/5 bg-white/2 flex flex-col justify-between items-start gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase mb-1">Export Database</h4>
                      <p className="text-[10px] text-slate-400">Download all your spreadsheets, sheets configurations, and tasks in a single file.</p>
                    </div>
                    <button 
                      onClick={handleExport}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white rounded-lg flex items-center gap-1.5 transition-colors self-stretch justify-center"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Backup (.json)
                    </button>
                  </div>

                  {/* Import Box */}
                  <div className="p-4 rounded-xl border border-white/5 bg-white/2 flex flex-col justify-between items-start gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase mb-1">Import Database</h4>
                      <p className="text-[10px] text-slate-400">Upload a saved JSON file to restore your tasks and spreadsheets database.</p>
                    </div>
                    <label className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer self-stretch justify-center">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Backup
                      <input 
                        type="file" 
                        accept=".json" 
                        onChange={handleImport} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* DANGER ZONE TAB */}
            {activeTab === 'danger' && (
              <div className="space-y-6">
                <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-rose-400 uppercase tracking-wider mb-1">Factory Reset Tracker</h3>
                    <p className="text-xs text-rose-300/80">
                      This action will permanently delete all sheets, all tasks, passwords, and custom configurations. This cannot be undone.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs text-slate-400 block">
                    Type <span className="font-semibold text-slate-200">"reset tracker"</span> in the input below to enable deletion:
                  </label>
                  <input 
                    type="text" 
                    value={resetConfirmation} 
                    onChange={(e) => handleResetCheck(e.target.value)} 
                    placeholder="reset tracker" 
                    className="w-full px-3 py-2 rounded-lg border border-rose-500/20 bg-rose-500/5 text-sm text-white focus:outline-none focus:border-rose-500/50"
                  />
                  <button 
                    disabled={!isResetValid}
                    onClick={handleResetAction}
                    className="w-full py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-white rounded-lg flex items-center justify-center gap-1.5 transition-all"
                  >
                    Delete All Data Permanently
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 flex justify-end">
          <button 
            onClick={onClose} 
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white rounded-lg transition-colors"
          >
            Close Settings
          </button>
        </div>

      </div>
    </div>
  );
}
