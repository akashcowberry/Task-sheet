import React, { useState, useEffect } from "react";
import {
  Lock,
  Unlock,
  KeyRound,
  ShieldAlert,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  isPasswordSetup,
  setupMasterPassword,
  verifyPassword,
  resetPassword,
} from "../utils/crypto";

export default function LockScreen({ onUnlock }) {
  const [isSetup, setIsSetup] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetCode, setResetCode] = useState("");
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    setIsSetup(isPasswordSetup());
  }, []);

  const handleSetup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 4) {
      setError("Passcode must be at least 4 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passcodes do not match.");
      return;
    }

    setLoading(true);
    try {
      await setupMasterPassword(password);
      setSuccess("Master Passcode set up successfully!");
      setTimeout(() => {
        onUnlock();
      }, 1000);
    } catch (err) {
      setError("An error occurred during setup. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const isValid = await verifyPassword(password);
      if (isValid) {
        setSuccess("Unlocked successfully!");
        setTimeout(() => {
          onUnlock();
        }, 800);
      } else {
        setError("Incorrect passcode. Please try again.");
        setPassword("");
      }
    } catch (err) {
      setError("Verification failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setShowReset(true);
    setError("");
  };

  const handleInitiateReset = async () => {
    setError("");
    setLoading(true);

    try {
      // Generate a recovery code and store it
      const recoveryCode = Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase();
      const timestamp = Date.now();

      // Store reset request in localStorage with expiry (30 minutes)
      const resetRequest = {
        code: recoveryCode,
        expires: timestamp + 30 * 60 * 1000, // 30 minutes
      };
      localStorage.setItem(
        "password_reset_request",
        JSON.stringify(resetRequest),
      );

      setResetCode(recoveryCode);
      setShowResetConfirm(true);
    } catch (err) {
      setError("Failed to initiate reset. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async () => {
    setError("");

    try {
      const storedRequest = localStorage.getItem("password_reset_request");
      if (!storedRequest) {
        setError("No reset request found. Please request a new reset code.");
        setShowReset(false);
        setShowResetConfirm(false);
        setResetCode("");
        return;
      }

      const resetRequest = JSON.parse(storedRequest);

      // Check if reset code is expired
      if (Date.now() > resetRequest.expires) {
        setError("Reset code has expired. Please request a new one.");
        localStorage.removeItem("password_reset_request");
        setShowReset(false);
        setShowResetConfirm(false);
        setResetCode("");
        return;
      }

      // Verify the entered code matches
      if (resetCode !== resetRequest.code) {
        setError("Invalid reset code. Please try again.");
        return;
      }

      // Check if new passwords match
      if (password.length < 4) {
        setError("New passcode must be at least 4 characters long.");
        return;
      }

      if (password !== confirmPassword) {
        setError("New passcodes do not match.");
        return;
      }

      setLoading(true);

      // Reset the password
      await resetPassword(password);

      // Clear reset data
      localStorage.removeItem("password_reset_request");

      setSuccess(
        "Password reset successfully! Please login with your new passcode.",
      );
      setTimeout(() => {
        setShowReset(false);
        setShowResetConfirm(false);
        setResetCode("");
        setPassword("");
        setConfirmPassword("");
        setSuccess("");
      }, 2000);
    } catch (err) {
      setError("Failed to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelReset = () => {
    setShowReset(false);
    setShowResetConfirm(false);
    setResetCode("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    localStorage.removeItem("password_reset_request");
  };

  // Reset Form Component
  const ResetForm = () => (
    <div className="space-y-4">
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 mb-4">
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-300">
            <p className="font-semibold mb-1">Warning: Password Reset</p>
            <p>
              Resetting your password will clear all encrypted data. All your
              saved tasks and credentials will be lost. This action cannot be
              undone.
            </p>
          </div>
        </div>
      </div>

      {!showResetConfirm ? (
        <>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Confirm Password Reset
            </label>
            <p className="text-sm text-slate-400">
              Click "Generate Reset Code" to receive a recovery code. You'll
              need this code to reset your password.
            </p>
          </div>

          <button
            type="button"
            onClick={handleInitiateReset}
            disabled={loading}
            className="w-full py-3 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-medium shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate Reset Code"}
          </button>

          <button
            type="button"
            onClick={handleCancelReset}
            className="w-full py-2 px-4 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-all"
          >
            Cancel
          </button>
        </>
      ) : (
        <>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Recovery Code
            </label>
            <div className="bg-slate-800/50 p-3 rounded-lg text-center">
              <p className="text-sm text-slate-400 mb-2">
                Your recovery code is:
              </p>
              <p className="text-2xl font-mono font-bold text-amber-400 tracking-wider">
                {resetCode}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                This code expires in 30 minutes. Save it securely!
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Enter Recovery Code
            </label>
            <input
              type="text"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value.toUpperCase())}
              placeholder="Enter recovery code"
              className="w-full px-4 py-3 rounded-lg glass-input text-white text-center tracking-wider font-mono"
              maxLength={8}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              New Passcode
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new passcode"
                className="w-full pl-10 pr-10 py-3 rounded-lg glass-input text-white"
              />
              <KeyRound className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-slate-400 hover:text-white transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Confirm New Passcode
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new passcode"
                className="w-full pl-10 pr-10 py-3 rounded-lg glass-input text-white"
              />
              <KeyRound className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirmReset}
            disabled={loading || !resetCode || !password || !confirmPassword}
            className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? "Resetting..." : "Confirm Password Reset"}
          </button>

          <button
            type="button"
            onClick={handleCancelReset}
            className="w-full py-2 px-4 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-all"
          >
            Cancel Reset
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-radial from-[#1e1b4b] via-[#0f172a] to-[#09090b] relative overflow-hidden">
      {/* Decorative backdrop glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl -z-10 animate-pulse-soft" />
      <div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -z-10 animate-pulse-soft"
        style={{ animationDelay: "1.5s" }}
      />

      <div className="w-full max-w-md glass-panel rounded-2xl p-8 shadow-premium relative border border-white/10">
        <div className="flex flex-col items-center mb-8">
          <div
            className={`p-4 rounded-full mb-4 ${
              success
                ? "bg-emerald-500/20 text-emerald-400"
                : "bg-primary/20 text-primary-hover"
            } border border-white/10 shadow-lg transition-all duration-300`}
          >
            {success ? (
              <Unlock className="w-8 h-8 animate-bounce" />
            ) : (
              <Lock className="w-8 h-8" />
            )}
          </div>
          <h1 className="text-3xl font-display font-bold text-center tracking-tight text-white">
            {showReset
              ? "Reset Master Passcode"
              : isSetup
                ? "Task Tracker Lock"
                : "Create Master Passcode"}
          </h1>
          <p className="text-sm text-slate-400 text-center mt-2">
            {showReset
              ? "Reset your master passcode (WARNING: This will clear all data)"
              : isSetup
                ? "Enter your master passcode to access your sheets"
                : "Protect your task tracker locally. Choose a passcode to secure your data."}
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 mb-6 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs animate-shake">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && !showReset && (
          <div className="flex items-center gap-2 mb-6 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {showReset ? (
          <ResetForm />
        ) : (
          <>
            {isSetup ? (
              /* UNLOCK FORM */
              <form onSubmit={handleUnlock} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                    Master Passcode
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-3 rounded-lg glass-input text-white text-center tracking-widest text-lg"
                      disabled={loading}
                      autoFocus
                    />
                    <KeyRound className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-slate-400 hover:text-white transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !password}
                  className="w-full py-3 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg hover:shadow-indigo-500/25 active:scale-98 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-indigo-600"
                >
                  {loading ? "Unlocking..." : "Unlock Sheets"}
                </button>

                {/* Forgot Password Link */}
                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs text-slate-400 hover:text-indigo-400 transition-colors"
                  >
                    Forgot Passcode?
                  </button>
                </div>
              </form>
            ) : (
              /* SETUP FORM */
              <form onSubmit={handleSetup} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                    New Passcode
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Define your passcode"
                      className="w-full pl-10 pr-10 py-3 rounded-lg glass-input text-white"
                      disabled={loading}
                    />
                    <KeyRound className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-slate-400 hover:text-white transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                    Confirm Passcode
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat passcode"
                      className="w-full pl-10 pr-10 py-3 rounded-lg glass-input text-white"
                      disabled={loading}
                    />
                    <KeyRound className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !password || !confirmPassword}
                  className="w-full py-3 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg hover:shadow-indigo-500/25 active:scale-98 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Creating..." : "Initialize Tracker"}
                </button>
              </form>
            )}
          </>
        )}

        <div className="mt-6 pt-6 border-t border-white/5 text-center">
          <p className="text-[10px] text-slate-500 leading-normal">
            No server backend is used. Your tasks and credentials are stored
            entirely in your local browser sandbox, encrypted in localStorage.
          </p>
        </div>
      </div>
    </div>
  );
}
