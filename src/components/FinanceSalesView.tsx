import React, { useState, useMemo } from "react";
import { Student, Course } from "../types";
import { 
  IndianRupee, 
  TrendingUp, 
  Clock, 
  CreditCard, 
  Download, 
  Printer, 
  Filter, 
  Calendar, 
  Search, 
  BookOpen, 
  CheckCircle2, 
  AlertCircle, 
  XCircle,
  PieChart,
  Edit2
} from "lucide-react";

interface FinanceSalesViewProps {
  students: Student[];
  courses: Course[];
  onUpdateStudentAmount?: (studentId: string, newAmount: number) => Promise<void>;
}

export const parseFee = (feeStr?: string): number => {
  if (!feeStr) return 0;
  const cleaned = feeStr.replace(/[^0-9]/g, '');
  return cleaned ? parseInt(cleaned, 10) : 0;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const FinanceSalesView: React.FC<FinanceSalesViewProps> = ({
  students,
  courses,
  onUpdateStudentAmount
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [dateRangePreset, setDateRangePreset] = useState<"all" | "today" | "week" | "month" | "custom">("all");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingAmount, setEditingAmount] = useState<string>("");

  // Map courses for easy lookup
  const courseMap = useMemo(() => {
    const map = new Map<string, Course>();
    courses.forEach(c => {
      map.set(c.id, c);
      map.set(c.title, c);
    });
    return map;
  }, [courses]);

  // Helper to get fee for a student
  const getStudentFee = (student: Student): number => {
    if (student.amountPaid !== undefined && student.amountPaid !== null) {
      return student.amountPaid;
    }
    const matchedCourse = courseMap.get(student.courseId) || courses.find(c => c.title.toLowerCase().trim() === student.courseId.toLowerCase().trim());
    return parseFee(matchedCourse?.fee);
  };

  // Filter students based on state
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      // Search
      const searchLower = searchTerm.toLowerCase();
      const name = `${student.firstName || ''} ${student.lastName || ''}`.toLowerCase();
      const phone = (student.phone || '').toLowerCase();
      const email = (student.email || '').toLowerCase();
      const id = (student.id || '').toLowerCase();
      const ref = (student.paymentReference || '').toLowerCase();

      const matchesSearch = !searchTerm || name.includes(searchLower) || phone.includes(searchLower) || email.includes(searchLower) || id.includes(searchLower) || ref.includes(searchLower);

      if (!matchesSearch) return false;

      // Course filter
      if (selectedCourseId !== "all") {
        const studentCourse = courseMap.get(student.courseId) || courses.find(c => c.title.toLowerCase().trim() === student.courseId.toLowerCase().trim());
        const studentCourseId = studentCourse?.id || student.courseId;
        if (studentCourseId !== selectedCourseId) return false;
      }

      // Payment Mode filter
      if (selectedPaymentMode !== "all") {
        const mode = student.paymentMode || "online";
        if (mode !== selectedPaymentMode) return false;
      }

      // Status filter
      if (selectedStatus !== "all") {
        if (student.status !== selectedStatus) return false;
      }

      // Date Filter
      if (student.registrationDate) {
        const regDate = new Date(student.registrationDate);
        const now = new Date();

        if (dateRangePreset === "today") {
          const isToday = regDate.toDateString() === now.toDateString();
          if (!isToday) return false;
        } else if (dateRangePreset === "week") {
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          if (regDate < sevenDaysAgo) return false;
        } else if (dateRangePreset === "month") {
          const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          if (regDate < thirtyDaysAgo) return false;
        } else if (dateRangePreset === "custom") {
          if (startDate) {
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
            if (regDate < start) return false;
          }
          if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            if (regDate > end) return false;
          }
        }
      }

      return true;
    });
  }, [students, searchTerm, selectedCourseId, selectedPaymentMode, selectedStatus, dateRangePreset, startDate, endDate, courseMap, courses]);

  // Overall statistics (unfiltered & filtered)
  const stats = useMemo(() => {
    let totalApprovedRevenue = 0;
    let totalPendingRevenue = 0;
    let totalApprovedCount = 0;
    let totalPendingCount = 0;
    let totalRejectedCount = 0;

    let cashAmount = 0;
    let onlineAmount = 0;
    let upiAmount = 0;

    const courseRevenueMap: Record<string, { title: string; count: number; revenue: number }> = {};

    courses.forEach(c => {
      courseRevenueMap[c.id] = { title: c.title, count: 0, revenue: 0 };
    });

    filteredStudents.forEach(student => {
      const fee = getStudentFee(student);
      const mode = student.paymentMode || "online";

      if (student.status === "approved") {
        totalApprovedRevenue += fee;
        totalApprovedCount++;

        if (mode === "cash") cashAmount += fee;
        else if (mode === "upi") upiAmount += fee;
        else onlineAmount += fee;

        // Course breakdown
        const matchedCourse = courseMap.get(student.courseId) || courses.find(c => c.title.toLowerCase().trim() === student.courseId.toLowerCase().trim());
        const courseKey = matchedCourse?.id || student.courseId;

        if (!courseRevenueMap[courseKey]) {
          courseRevenueMap[courseKey] = { title: matchedCourse?.title || student.courseId, count: 0, revenue: 0 };
        }
        courseRevenueMap[courseKey].count += 1;
        courseRevenueMap[courseKey].revenue += fee;
      } else if (student.status === "pending") {
        totalPendingRevenue += fee;
        totalPendingCount++;
      } else if (student.status === "rejected") {
        totalRejectedCount++;
      }
    });

    const avgRevenue = totalApprovedCount > 0 ? totalApprovedRevenue / totalApprovedCount : 0;

    return {
      totalApprovedRevenue,
      totalPendingRevenue,
      totalApprovedCount,
      totalPendingCount,
      totalRejectedCount,
      avgRevenue,
      cashAmount,
      onlineAmount,
      upiAmount,
      courseRevenueMap
    };
  }, [filteredStudents, courses, courseMap]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = ["Student ID", "Full Name", "Phone", "Email", "Course Name", "Fee Amount (INR)", "Payment Mode", "Payment Ref / UTR", "Registration Date", "Payment Status"];
    
    const rows = filteredStudents.map(s => {
      const course = courseMap.get(s.courseId) || courses.find(c => c.title.toLowerCase().trim() === s.courseId.toLowerCase().trim());
      const fee = getStudentFee(s);
      const fullName = `"${(s.firstName || '')} ${(s.lastName || '')}"`;
      const courseTitle = `"${course?.title || s.courseId}"`;
      const dateStr = s.registrationDate ? new Date(s.registrationDate).toLocaleDateString("en-IN") : "";

      return [
        s.id,
        fullName,
        s.phone || "",
        s.email || "",
        courseTitle,
        fee,
        (s.paymentMode || "online").toUpperCase(),
        `"${s.paymentReference || ''}"`,
        dateStr,
        s.status.toUpperCase()
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Finance_Sales_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print PDF Report
  const handlePrintReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const reportTitle = "Selvalakshmi Foundation - Financial Sales Report";
    const dateGenerated = new Date().toLocaleString("en-IN");

    const rowsHtml = filteredStudents.map(s => {
      const course = courseMap.get(s.courseId) || courses.find(c => c.title.toLowerCase().trim() === s.courseId.toLowerCase().trim());
      const fee = getStudentFee(s);
      const dateStr = s.registrationDate ? new Date(s.registrationDate).toLocaleDateString("en-IN") : "-";

      return `
        <tr>
          <td>${s.id}</td>
          <td><strong>${s.firstName} ${s.lastName}</strong><br/><small style="color:#666;">${s.phone}</small></td>
          <td>${course?.title || s.courseId}</td>
          <td>${formatCurrency(fee)}</td>
          <td>${(s.paymentMode || 'online').toUpperCase()}</td>
          <td>${s.paymentReference || '-'}</td>
          <td>${dateStr}</td>
          <td><span class="status-${s.status}">${s.status.toUpperCase()}</span></td>
        </tr>
      `;
    }).join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${reportTitle}</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 30px; color: #1e293b; }
            h1 { color: #2d4a3e; margin-bottom: 5px; }
            .subtitle { color: #64748b; font-size: 14px; margin-bottom: 20px; }
            .kpi-grid { display: flex; gap: 15px; margin-bottom: 25px; }
            .kpi-card { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; }
            .kpi-title { font-size: 12px; text-transform: uppercase; color: #64748b; font-weight: bold; }
            .kpi-value { font-size: 22px; font-weight: bold; color: #0f172a; margin-top: 5px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px; }
            th { background-color: #f1f5f9; text-align: left; padding: 10px; border-bottom: 2px solid #cbd5e1; color: #334155; }
            td { padding: 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
            .status-approved { color: #166534; font-weight: bold; background: #dcfce7; padding: 2px 6px; border-radius: 4px; font-size: 11px; }
            .status-pending { color: #854d0e; font-weight: bold; background: #fef9c3; padding: 2px 6px; border-radius: 4px; font-size: 11px; }
            .status-rejected { color: #991b1b; font-weight: bold; background: #fee2e2; padding: 2px 6px; border-radius: 4px; font-size: 11px; }
            .footer { margin-top: 30px; font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          </style>
        </head>
        <body>
          <h1>Selvalakshmi Foundation</h1>
          <div class="subtitle">${reportTitle} — Generated on ${dateGenerated}</div>

          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-title">Confirmed Total Sales</div>
              <div class="kpi-value">${formatCurrency(stats.totalApprovedRevenue)}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-title">Pending Sales</div>
              <div class="kpi-value">${formatCurrency(stats.totalPendingRevenue)}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-title">Paid Registrations</div>
              <div class="kpi-value">${stats.totalApprovedCount}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-title">Avg. Sale per Student</div>
              <div class="kpi-value">${formatCurrency(stats.avgRevenue)}</div>
            </div>
          </div>

          <h3>Detailed Transactions (${filteredStudents.length} Records)</h3>
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Course</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Payment Ref</th>
                <th>Reg. Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="footer">
            Confidential — Internal Financial Document — Selvalakshmi Foundation
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleSaveAmountEdit = async (studentId: string) => {
    if (!onUpdateStudentAmount) return;
    const val = parseFloat(editingAmount);
    if (isNaN(val) || val < 0) {
      alert("Please enter a valid amount");
      return;
    }
    await onUpdateStudentAmount(studentId, val);
    setEditingStudentId(null);
    setEditingAmount("");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Primary Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-sage-100">
        <div>
          <h2 className="text-2xl font-serif font-bold text-slate-900 flex items-center gap-2">
            <IndianRupee className="w-7 h-7 text-sage-700" /> Financial Sales Overview
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Real-time track of course sales revenue, payment modes, and financial collection performance.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-sage-50 text-sage-800 hover:bg-sage-100 border border-sage-200 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4 text-sage-600" /> Export CSV
          </button>
          <button
            onClick={handlePrintReport}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-sage-700 text-white hover:bg-sage-800 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print / PDF Report
          </button>
        </div>
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-emerald-50 to-white p-5 rounded-2xl border border-emerald-100 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Confirmed Sales</span>
            <div className="p-2.5 bg-emerald-100/80 rounded-xl text-emerald-700">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-3">{formatCurrency(stats.totalApprovedRevenue)}</div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold mt-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{stats.totalApprovedCount} Approved Payments</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-white p-5 rounded-2xl border border-amber-100 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">Pending Collection</span>
            <div className="p-2.5 bg-amber-100/80 rounded-xl text-amber-700">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-3">{formatCurrency(stats.totalPendingRevenue)}</div>
          <div className="flex items-center gap-1.5 text-xs text-amber-700 font-semibold mt-2">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{stats.totalPendingCount} Pending Registrations</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-white p-5 rounded-2xl border border-blue-100 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800">Avg. Sale / Student</span>
            <div className="p-2.5 bg-blue-100/80 rounded-xl text-blue-700">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-3">{formatCurrency(stats.avgRevenue)}</div>
          <div className="text-xs text-slate-500 font-medium mt-2">
            Average revenue per paid student
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-white p-5 rounded-2xl border border-purple-100 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-800">Paid Enrolments</span>
            <div className="p-2.5 bg-purple-100/80 rounded-xl text-purple-700">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-3">{stats.totalApprovedCount}</div>
          <div className="text-xs text-purple-700 font-semibold mt-2">
            Out of {filteredStudents.length} total registrations
          </div>
        </div>
      </div>

      {/* Sales Analytics & Payment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Method Breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-sage-100 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <PieChart className="w-4 h-4 text-sage-600" /> Revenue by Payment Mode
          </h3>
          <div className="space-y-3 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700">UPI Payments</span>
                <span className="text-slate-900 font-bold">{formatCurrency(stats.upiAmount)}</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-500" 
                  style={{ width: `${stats.totalApprovedRevenue > 0 ? (stats.upiAmount / stats.totalApprovedRevenue) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700">Online / Gateway</span>
                <span className="text-slate-900 font-bold">{formatCurrency(stats.onlineAmount)}</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-500 h-full transition-all duration-500" 
                  style={{ width: `${stats.totalApprovedRevenue > 0 ? (stats.onlineAmount / stats.totalApprovedRevenue) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700">Cash / Manual</span>
                <span className="text-slate-900 font-bold">{formatCurrency(stats.cashAmount)}</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-purple-500 h-full transition-all duration-500" 
                  style={{ width: `${stats.totalApprovedRevenue > 0 ? (stats.cashAmount / stats.totalApprovedRevenue) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Course Sales Revenue Breakdown */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-sage-100 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sage-600" /> Revenue Breakdown by Course
          </h3>
          <div className="space-y-4 pt-1">
            {Object.values(stats.courseRevenueMap).map((item, idx) => {
              const pct = stats.totalApprovedRevenue > 0 ? Math.round((item.revenue / stats.totalApprovedRevenue) * 100) : 0;
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 max-w-[65%] truncate">{item.title}</span>
                    <span className="font-extrabold text-sage-900">{formatCurrency(item.revenue)} <span className="text-slate-400 font-normal">({item.count} students)</span></span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-sage-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-sage-100 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by student name, phone, email, or UTR / reference..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sage-500/20 focus:border-sage-500"
            />
          </div>

          {/* Quick Date Presets */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setDateRangePreset("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${dateRangePreset === "all" ? "bg-sage-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              All Time
            </button>
            <button
              onClick={() => setDateRangePreset("today")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${dateRangePreset === "today" ? "bg-sage-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              Today
            </button>
            <button
              onClick={() => setDateRangePreset("week")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${dateRangePreset === "week" ? "bg-sage-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              Last 7 Days
            </button>
            <button
              onClick={() => setDateRangePreset("month")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${dateRangePreset === "month" ? "bg-sage-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              Last 30 Days
            </button>
            <button
              onClick={() => setDateRangePreset("custom")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${dateRangePreset === "custom" ? "bg-sage-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              Custom
            </button>
          </div>
        </div>

        {/* Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Course Filter</label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-sage-500"
            >
              <option value="all">All Courses</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Payment Mode</label>
            <select
              value={selectedPaymentMode}
              onChange={(e) => setSelectedPaymentMode(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-sage-500"
            >
              <option value="all">All Modes</option>
              <option value="upi">UPI</option>
              <option value="online">Online / Gateway</option>
              <option value="cash">Cash</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-sage-500"
            >
              <option value="all">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {dateRangePreset === "custom" && (
            <div className="sm:col-span-3 md:col-span-1 flex items-center gap-2">
              <div className="flex-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">From</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-medium"
                />
              </div>
              <div className="flex-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">To</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-medium"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-sage-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-sage-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Financial Transactions ({filteredStudents.length})</h3>
          <span className="text-xs text-slate-500 font-medium">Showing matching payments</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="py-3.5 px-4">Student ID / Name</th>
                <th className="py-3.5 px-4">Course Enrolled</th>
                <th className="py-3.5 px-4">Fee Amount</th>
                <th className="py-3.5 px-4">Payment Mode</th>
                <th className="py-3.5 px-4">Payment Ref / UTR</th>
                <th className="py-3.5 px-4">Reg. Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No financial transactions match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => {
                  const course = courseMap.get(s.courseId) || courses.find(c => c.title.toLowerCase().trim() === s.courseId.toLowerCase().trim());
                  const fee = getStudentFee(s);
                  const isEditingThis = editingStudentId === s.id;

                  return (
                    <tr key={s.id} className="hover:bg-sage-50/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{s.firstName} {s.lastName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{s.id} • {s.phone}</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-[200px]">
                        <div className="font-semibold text-slate-800 truncate" title={course?.title || s.courseId}>
                          {course?.title || s.courseId}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-900">
                        {isEditingThis ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={editingAmount}
                              onChange={(e) => setEditingAmount(e.target.value)}
                              className="w-20 px-2 py-1 border border-sage-300 rounded text-xs font-bold"
                            />
                            <button
                              onClick={() => handleSaveAmountEdit(s.id)}
                              className="bg-green-600 text-white px-2 py-1 rounded text-[10px] font-bold hover:bg-green-700"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingStudentId(null)}
                              className="bg-slate-200 text-slate-700 px-1.5 py-1 rounded text-[10px]"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span>{formatCurrency(fee)}</span>
                            {onUpdateStudentAmount && (
                              <button
                                onClick={() => {
                                  setEditingStudentId(s.id);
                                  setEditingAmount(fee.toString());
                                }}
                                title="Edit Paid Amount"
                                className="text-slate-400 hover:text-sage-700 transition"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="uppercase font-bold text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {s.paymentMode || "online"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                        {s.paymentReference || "-"}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        {s.registrationDate ? new Date(s.registrationDate).toLocaleDateString("en-IN") : "-"}
                      </td>
                      <td className="py-3.5 px-4">
                        {s.status === "approved" && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Approved
                          </span>
                        )}
                        {s.status === "pending" && (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        )}
                        {s.status === "rejected" && (
                          <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> Rejected
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-[11px] text-slate-400 font-mono">
                          {s.password ? `PW: ${s.password}` : ''}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
