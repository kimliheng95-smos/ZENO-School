import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  Plus,
  Trash2,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  DollarSign,
  Receipt,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Student {
  id: number;
  student_code: string;
  first_name: string;
  last_name: string;
}

interface FeeType {
  id: number;
  name: string;
  code: string;
  default_amount: number;
}

interface Payment {
  id: number;
  receipt_number: string;
  amount: number;
  payment_method: string;
  payment_date: string;
  status: string;
}

interface StudentFee {
  id: number;
  student_id: number;
  fee_type_id: number;
  description: string | null;
  amount: number;
  discount_amount: number;
  due_date: string;
  status: "pending" | "partially_paid" | "paid" | "overdue" | "cancelled";
  student?: Student;
  fee_type?: FeeType;
  feeType?: FeeType;
  payments?: Payment[];
}

export default function Fees() {
  const { t } = useLanguage();
  const [fees, setFees] = useState<StudentFee[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [feeTypes, setFeeTypes] = useState<FeeType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Assign fee modal
  const [showFeeModal, setShowFeeModal] = useState(false);
  const [savingFee, setSavingFee] = useState(false);
  const [feeForm, setFeeForm] = useState({
    student_id: "",
    fee_type_id: "",
    description: "",
    amount: "",
    discount_amount: "0",
    due_date: new Date().toISOString().slice(0, 10),
  });

  // Fee type modal
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [typeForm, setTypeForm] = useState({
    name: "",
    code: "",
    default_amount: "500",
  });

  // Payment modal
  const [payingFee, setPayingFee] = useState<StudentFee | null>(null);
  const [savingPayment, setSavingPayment] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    payment_method: "cash",
    transaction_reference: "",
    remarks: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [feesRes, studentsRes, typesRes] = await Promise.all([
        fetch(`${API_URL}/fees`, { headers: { Accept: "application/json" } }),
        fetch(`${API_URL}/students`, { headers: { Accept: "application/json" } }),
        fetch(`${API_URL}/fee-types`, { headers: { Accept: "application/json" } }),
      ]);

      const feesJson = await feesRes.json();
      const studentsJson = await studentsRes.json();
      const typesJson = await typesRes.json();

      if (feesJson?.success) setFees(feesJson.data || []);
      if (studentsJson?.success) setStudents(studentsJson.data || []);
      if (typesJson?.success) setFeeTypes(typesJson.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load fees.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadData());
  }, [loadData]);

  const handleAssignFee = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingFee(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/fees`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...feeForm,
          student_id: Number(feeForm.student_id),
          fee_type_id: Number(feeForm.fee_type_id),
          amount: Number(feeForm.amount),
          discount_amount: Number(feeForm.discount_amount || 0),
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to assign fee.");
      }

      setShowFeeModal(false);
      setMessage("Fee invoice assigned successfully.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to assign fee.");
    } finally {
      setSavingFee(false);
    }
  };

  const handleCreateFeeType = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_URL}/fee-types`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...typeForm,
          default_amount: Number(typeForm.default_amount),
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to create fee type.");
      }
      setShowTypeModal(false);
      setTypeForm({ name: "", code: "", default_amount: "500" });
      setMessage("Fee type created.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create fee type.");
    }
  };

  const openPaymentModal = (fee: StudentFee) => {
    const paid = (fee.payments || [])
      .filter((p) => p.status === "completed")
      .reduce((sum, p) => sum + Number(p.amount), 0);
    const remaining = Math.max(
      0,
      Number(fee.amount) - Number(fee.discount_amount) - paid,
    );
    setPayingFee(fee);
    setPaymentForm({
      amount: remaining > 0 ? String(remaining.toFixed(2)) : "",
      payment_method: "cash",
      transaction_reference: "",
      remarks: "",
    });
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingFee) return;
    setSavingPayment(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/fees/${payingFee.id}/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          amount: Number(paymentForm.amount),
          payment_method: paymentForm.payment_method,
          transaction_reference: paymentForm.transaction_reference || null,
          remarks: paymentForm.remarks || null,
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to record payment.");
      }
      setPayingFee(null);
      setMessage(
        `Payment recorded! Receipt: ${result.data?.payment?.receipt_number ?? ""}`,
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record payment.");
    } finally {
      setSavingPayment(false);
    }
  };

  const handleDeleteFee = async (id: number) => {
    if (!window.confirm("Delete this fee invoice?")) return;
    try {
      const res = await fetch(`${API_URL}/fees/${id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to delete fee.");
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete fee.");
    }
  };

  const totalBilled = fees.reduce(
    (sum, f) => sum + Math.max(0, Number(f.amount) - Number(f.discount_amount)),
    0,
  );
  const totalCollected = fees.reduce(
    (sum, f) =>
      sum +
      (f.payments || [])
        .filter((p) => p.status === "completed")
        .reduce((s, p) => s + Number(p.amount), 0),
    0,
  );
  const totalOutstanding = Math.max(0, totalBilled - totalCollected);

  const getStatusBadge = (status: StudentFee["status"]) => {
    switch (status) {
      case "paid":
        return "bg-emerald-100 text-emerald-700";
      case "partially_paid":
        return "bg-blue-100 text-blue-700";
      case "overdue":
        return "bg-red-100 text-red-700";
      case "cancelled":
        return "bg-slate-100 text-slate-500";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {t("fees_title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("fees_subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {t("refresh")}
          </button>
          <button
            onClick={() => setShowTypeModal(true)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus size={16} />
            {t("new_fee_type")}
          </button>
          <button
            onClick={() => {
              setFeeForm({
                student_id: students[0]?.id ? String(students[0].id) : "",
                fee_type_id: feeTypes[0]?.id ? String(feeTypes[0].id) : "",
                description: "",
                amount: feeTypes[0]?.default_amount
                  ? String(feeTypes[0].default_amount)
                  : "",
                discount_amount: "0",
                due_date: new Date().toISOString().slice(0, 10),
              });
              setShowFeeModal(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={16} />
            {t("assign_fee")}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">{t("total_billed")}</span>
            <Receipt size={20} className="text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            ${totalBilled.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">{t("total_collected")}</span>
            <CheckCircle2 size={20} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            ${totalCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">{t("outstanding_balance")}</span>
            <DollarSign size={20} className="text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            ${totalOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Fees Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading student fees...
          </div>
        ) : fees.length === 0 ? (
          <div className="p-12 text-center">
            <CreditCard size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-600">
              No fee invoices found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">{t("student")}</th>
                  <th className="px-5 py-3.5">{t("fee_type")}</th>
                  <th className="px-5 py-3.5">{t("net_amount")}</th>
                  <th className="px-5 py-3.5">{t("paid")}</th>
                  <th className="px-5 py-3.5">{t("due_date")}</th>
                  <th className="px-5 py-3.5">{t("status")}</th>
                  <th className="px-5 py-3.5 text-right">{t("actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fees.map((fee) => {
                  const feeType = fee.feeType ?? fee.fee_type;
                  const net = Math.max(
                    0,
                    Number(fee.amount) - Number(fee.discount_amount),
                  );
                  const paid = (fee.payments || [])
                    .filter((p) => p.status === "completed")
                    .reduce((s, p) => s + Number(p.amount), 0);

                  return (
                    <tr key={fee.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-800">
                          {fee.student
                            ? `${fee.student.first_name} ${fee.student.last_name}`
                            : `Student #${fee.student_id}`}
                        </p>
                        <p className="text-xs text-slate-500">
                          {fee.student?.student_code}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {feeType?.name ?? "Fee"}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-800">
                        ${net.toFixed(2)}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-emerald-600">
                        ${paid.toFixed(2)}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {fee.due_date.slice(0, 10)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusBadge(fee.status)}`}
                        >
                          {fee.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {fee.status !== "paid" && fee.status !== "cancelled" && (
                            <button
                              onClick={() => openPaymentModal(fee)}
                              className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                            >
                              {t("pay")}
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteFee(fee.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Assign Fee Modal */}
      {showFeeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-800">Assign Fee</h3>
              <button
                onClick={() => setShowFeeModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAssignFee} className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Student *
                </label>
                <select
                  required
                  value={feeForm.student_id}
                  onChange={(e) =>
                    setFeeForm({ ...feeForm, student_id: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Select student...</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.student_code} — {s.first_name} {s.last_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Fee Type *
                </label>
                <select
                  required
                  value={feeForm.fee_type_id}
                  onChange={(e) => {
                    const selected = feeTypes.find(
                      (t) => String(t.id) === e.target.value,
                    );
                    setFeeForm({
                      ...feeForm,
                      fee_type_id: e.target.value,
                      amount: selected
                        ? String(selected.default_amount)
                        : feeForm.amount,
                    });
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Select fee type...</option>
                  {feeTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} (${t.default_amount})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Amount ($) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    step="0.01"
                    value={feeForm.amount}
                    onChange={(e) =>
                      setFeeForm({ ...feeForm, amount: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Discount ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={feeForm.discount_amount}
                    onChange={(e) =>
                      setFeeForm({ ...feeForm, discount_amount: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Due Date *
                </label>
                <input
                  type="date"
                  required
                  value={feeForm.due_date}
                  onChange={(e) =>
                    setFeeForm({ ...feeForm, due_date: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFeeModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingFee}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {savingFee ? "Saving..." : "Assign Fee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Fee Type Modal */}
      {showTypeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-800">
                Create Fee Type
              </h3>
              <button
                onClick={() => setShowTypeModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateFeeType} className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Semester Tuition Fee"
                  value={typeForm.name}
                  onChange={(e) =>
                    setTypeForm({ ...typeForm, name: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TUITION-SEM"
                  value={typeForm.code}
                  onChange={(e) =>
                    setTypeForm({ ...typeForm, code: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Default Amount ($) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  value={typeForm.default_amount}
                  onChange={(e) =>
                    setTypeForm({ ...typeForm, default_amount: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTypeModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {payingFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-800">
                Record Payment
              </h3>
              <button
                onClick={() => setPayingFee(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Amount ($) *
                </label>
                <input
                  type="number"
                  required
                  min={0.01}
                  step="0.01"
                  value={paymentForm.amount}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, amount: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Payment Method *
                </label>
                <select
                  value={paymentForm.payment_method}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      payment_method: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="cash">Cash</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="aba_payway">ABA PayWay</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Transaction Reference
                </label>
                <input
                  type="text"
                  placeholder="Optional bank/ABA reference"
                  value={paymentForm.transaction_reference}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      transaction_reference: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPayingFee(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPayment}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {savingPayment ? "Recording..." : "Confirm Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
