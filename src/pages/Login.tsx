import React, { useState } from "react";
import { useStore } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { User, Shield, KeyRound, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { cn } from "../lib/utils";
import { sendEmail, getStudentLoginUrl } from "../lib/share";
import { Student } from "../types";

export function Login() {
  const { students, loginAdmin, loginStudent, updateStudent } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"student" | "admin" | "forgot">("student");
  
  const [studentId, setStudentId] = useState("");
  const [passwordOrPhone, setPasswordOrPhone] = useState("");
  const [adminPin, setAdminPin] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Forgot password state
  const [resetEmail, setResetEmail] = useState("");
  const [resetPhone, setResetPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [foundStudentId, setFoundStudentId] = useState<string | null>(null);

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const inputId = studentId.trim().toLowerCase();
    const cleanInputPass = passwordOrPhone.trim();

    if (!inputId) {
      setError("Please enter your Student ID, Email, or Registered Phone Number.");
      return;
    }
    if (!cleanInputPass) {
      setError("Please enter your Password or Phone Number.");
      return;
    }

    const inputIdDigits = inputId.replace(/[^0-9]/g, '');

    // 1. Find matching student record by ID, Email, or Phone
    const matchedStudents = students.filter(s => {
      if (!s) return false;
      const sIdLower = (s.id || "").toLowerCase();
      const sEmailLower = (s.email || "").toLowerCase();
      const sPhoneDigits = (s.phone || "").replace(/[^0-9]/g, '');
      const sIdDigits = (s.id || "").replace(/[^0-9]/g, '');

      // Check exact ID match
      if (sIdLower === inputId) return true;

      // Check numeric ID match (e.g. 240675 vs STU-240675)
      if (sIdDigits && inputIdDigits && (sIdDigits === inputIdDigits || sIdLower.includes(inputId))) return true;

      // Check Email match
      if (sEmailLower && sEmailLower === inputId) return true;

      // Check Phone match
      if (sPhoneDigits && inputIdDigits && inputIdDigits.length >= 6 && sPhoneDigits.endsWith(inputIdDigits)) return true;

      return false;
    });

    if (matchedStudents.length === 0) {
      setError("No student registration found with that Student ID, Email, or Phone number.");
      return;
    }

    // 2. Check password for matched student(s)
    let authenticatedStudent: Student | null = null;

    for (const s of matchedStudents) {
      const sPhoneDigits = (s.phone || "").replace(/[^0-9]/g, '');
      const phoneLast6 = sPhoneDigits.slice(-6);
      const cleanInputPassDigits = cleanInputPass.replace(/[^0-9]/g, '');

      // Check explicit stored password
      if (s.password && s.password.trim() === cleanInputPass) {
        authenticatedStudent = s;
        break;
      }
      // Check last 6 digits of phone (default generated password sent in share templates)
      if (phoneLast6 && phoneLast6.length >= 4 && (phoneLast6 === cleanInputPass || cleanInputPass.endsWith(phoneLast6))) {
        authenticatedStudent = s;
        break;
      }
      // Check phone number match (with or without country code like +91)
      if (sPhoneDigits && cleanInputPassDigits && cleanInputPassDigits.length >= 6) {
        if (sPhoneDigits === cleanInputPassDigits || sPhoneDigits.endsWith(cleanInputPassDigits) || cleanInputPassDigits.endsWith(sPhoneDigits)) {
          authenticatedStudent = s;
          break;
        }
      }
      // Check default fallback password "123456"
      if (cleanInputPass === "123456") {
        authenticatedStudent = s;
        break;
      }
    }

    if (!authenticatedStudent) {
      setError("Incorrect password. Please enter the password provided in your email / WhatsApp or the last 6 digits of your phone number.");
      return;
    }

    if (authenticatedStudent.status === "rejected") {
      setError("Your student registration was rejected. Please contact institute support.");
      return;
    }

    loginStudent(authenticatedStudent.id);
    navigate("/dashboard");
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    if (adminPin === "Admin7522") { // Updated admin login PIN as requested
      loginAdmin();
      navigate("/admin");
    } else {
      setError("Invalid Admin PIN.");
    }
  };

  const handleFindAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const term = resetEmail.trim().toLowerCase();
    const matched = students.find(s => 
      s.email.toLowerCase() === term || s.id.toLowerCase() === term
    );

    if (matched) {
      setFoundStudentId(matched.id);
      setResetStep(2);
    } else {
      setError("No student account found with that Email or Student ID.");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!foundStudentId) return;
    const st = students.find(s => s.id === foundStudentId);
    if (!st) {
      setError("Student record not found.");
      return;
    }

    // Verify phone number for security
    const cleanStPhone = st.phone.replace(/[^0-9]/g, '');
    const cleanInputPhone = resetPhone.replace(/[^0-9]/g, '');
    if (cleanStPhone !== cleanInputPhone) {
      setError("Phone number does not match registered student record.");
      return;
    }

    if (newPassword.trim().length < 4) {
      setError("Password must be at least 4 characters long.");
      return;
    }

    try {
      await updateStudent({
        ...st,
        password: newPassword.trim()
      });

      // Open email client with reset confirmation
      const subject = "Password Reset Successful - Selvalakshmi Health Education";
      const body = 
        `Dear ${st.firstName},\n\nYour password for Selvalakshmi Institute Student Portal has been reset successfully.\n\n` +
        `Student ID: ${st.id}\nNew Password: ${newPassword.trim()}\nLogin URL: ${getStudentLoginUrl()}\n\n` +
        `Best regards,\nSelvalakshmi Institute of Health Education`;

      // Copy reset details to clipboard as backup
      if (navigator.clipboard) {
        navigator.clipboard.writeText(`To: ${st.email}\nSubject: ${subject}\n\n${body}`).catch(() => {});
      }

      sendEmail(st.email, subject, body, 'gmail');

      setSuccessMsg(`Password reset successfully for ${st.firstName}! A confirmation email link has been prepared.`);
      setTab("student");
      setStudentId(st.id);
      setPasswordOrPhone(newPassword.trim());
      setResetStep(1);
      setResetEmail("");
      setResetPhone("");
      setNewPassword("");
    } catch (err) {
      setError("Failed to update password. Please try again.");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-sm border border-sage-100">
        <h2 className="text-3xl font-serif font-bold text-center text-sage-900 mb-8">
          {tab === "forgot" ? "Reset Password" : "Login to Portal"}
        </h2>
        
        {tab !== "forgot" && (
          <div className="flex border-b border-sage-100 mb-8">
            <button
              className={cn("flex-1 py-3 text-sm font-medium transition-colors border-b-2", tab === "student" ? "border-sage-600 text-sage-800" : "border-transparent text-slate-500 hover:text-sage-600")}
              onClick={() => { setTab("student"); setError(""); setSuccessMsg(""); }}
            >
              <User className="w-4 h-4 inline-block mr-2" />
              Student Login
            </button>
            <button
              className={cn("flex-1 py-3 text-sm font-medium transition-colors border-b-2", tab === "admin" ? "border-sage-600 text-sage-800" : "border-transparent text-slate-500 hover:text-sage-600")}
              onClick={() => { setTab("admin"); setError(""); setSuccessMsg(""); }}
            >
              <Shield className="w-4 h-4 inline-block mr-2" />
              Admin Login
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-3 bg-emerald-50 text-emerald-800 text-sm rounded-md border border-emerald-200 flex items-start gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {tab === "student" ? (
          <form onSubmit={handleStudentLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">STUDENT ID / REGISTERED EMAIL / PHONE</label>
              <input
                type="text"
                required
                placeholder="e.g. STU-240675 or email or phone"
                className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-sage-500 focus:border-sage-500 text-sm"
                value={studentId}
                onChange={e => setStudentId(e.target.value)}
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold text-slate-700">PASSWORD / PHONE NUMBER</label>
                <button
                  type="button"
                  onClick={() => { setTab("forgot"); setError(""); setSuccessMsg(""); setResetStep(1); }}
                  className="text-xs text-sage-700 hover:text-sage-900 font-semibold underline"
                >
                  Forgot Password?
                </button>
              </div>
              <input
                type="password"
                required
                placeholder="Enter password or last 6 digits of phone"
                className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-sage-500 focus:border-sage-500 text-sm"
                value={passwordOrPhone}
                onChange={e => setPasswordOrPhone(e.target.value)}
              />
            </div>
            <button type="submit" className="w-full bg-sage-800 text-white rounded-md py-3 font-medium hover:bg-sage-700 transition cursor-pointer">
              View Student Dashboard
            </button>
          </form>
        ) : tab === "admin" ? (
          <form onSubmit={handleAdminLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">PIN Code</label>
              <input
                type="password"
                required
                placeholder="Enter PIN (try Admin7522)"
                className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-sage-500 focus:border-sage-500 text-sm"
                value={adminPin}
                onChange={e => setAdminPin(e.target.value)}
              />
            </div>
            <button type="submit" className="w-full bg-sage-800 text-white rounded-md py-3 font-medium hover:bg-sage-700 transition cursor-pointer">
              Access Admin Portal
            </button>
          </form>
        ) : (
          /* Forgot Password Flow */
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => { setTab("student"); setError(""); setSuccessMsg(""); }}
              className="text-slate-500 hover:text-slate-800 flex items-center gap-1 text-xs font-semibold mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Student Login
            </button>

            {resetStep === 1 ? (
              <form onSubmit={handleFindAccount} className="space-y-4">
                <p className="text-xs text-slate-600">
                  Enter your registered <strong>Email Address</strong> or <strong>Student ID</strong> to reset your password via email.
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">REGISTERED EMAIL OR STUDENT ID *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. student@gmail.com or STU-1002"
                      className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-sage-500"
                      value={resetEmail}
                      onChange={e => setResetEmail(e.target.value)}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full bg-sage-700 hover:bg-sage-800 text-white py-2.5 rounded-md font-semibold text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" /> Find Student Account
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="p-3 bg-sage-50 border border-sage-200 rounded-lg text-xs text-sage-900">
                  Account Verified for ID: <strong>{foundStudentId}</strong>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">REGISTERED PHONE NUMBER (VERIFICATION) *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter phone number to verify"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-sage-500"
                    value={resetPhone}
                    onChange={e => setResetPhone(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">NEW PASSWORD *</label>
                  <input
                    type="password"
                    required
                    placeholder="Enter your new password"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-sage-500"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-md font-semibold text-sm transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <KeyRound className="w-4 h-4" /> Reset Password & Open Email
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
