import { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Plus,
  Save,
  Trash2,
  Edit,
  X,
  AlertCircle,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import UniversityLogo, {
  BRAND_GUIDELINE,
} from "../../components/brand/UniversityLogo";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Campus {
  id: number;
  name: string;
  code: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  is_active: boolean;
}

interface GeneralSettings {
  university_name: string;
  university_short_name: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  passing_grade: string;
}

const DEFAULT_SETTINGS: GeneralSettings = {
  university_name: "ZENO University",
  university_short_name: "ZU",
  contact_email: "info@zeno.edu.kh",
  contact_phone: "+855 23 880 612",
  address: "Russian Federation Blvd, Phnom Penh",
  passing_grade: "50",
};

export default function Settings() {
  const { lang, t } = useLanguage();
  const [settings, setSettings] = useState<GeneralSettings>(DEFAULT_SETTINGS);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Campus modal state
  const [showCampusModal, setShowCampusModal] = useState(false);
  const [editingCampus, setEditingCampus] = useState<Campus | null>(null);
  const [campusForm, setCampusForm] = useState({
    name: "",
    code: "",
    address: "",
    phone: "",
    email: "",
    is_active: true,
  });
  const [savingCampus, setSavingCampus] = useState(false);

  const loadData = async () => {
    setError("");
    try {
      const [settingsRes, campusesRes] = await Promise.all([
        fetch(`${API_URL}/settings`, { headers: { Accept: "application/json" } }),
        fetch(`${API_URL}/campuses`, { headers: { Accept: "application/json" } }),
      ]);

      if (settingsRes.ok) {
        const settingsJson = await settingsRes.json();
        if (settingsJson.success && settingsJson.data?.values) {
          const vals = settingsJson.data.values;
          setSettings({
            university_name: vals.university_name ?? DEFAULT_SETTINGS.university_name,
            university_short_name:
              vals.university_short_name ?? DEFAULT_SETTINGS.university_short_name,
            contact_email: vals.contact_email ?? DEFAULT_SETTINGS.contact_email,
            contact_phone: vals.contact_phone ?? DEFAULT_SETTINGS.contact_phone,
            address: vals.address ?? DEFAULT_SETTINGS.address,
            passing_grade: vals.passing_grade ?? DEFAULT_SETTINGS.passing_grade,
          });
        }
      }

      if (campusesRes.ok) {
        const campusesJson = await campusesRes.json();
        if (campusesJson.success && Array.isArray(campusesJson.data)) {
          setCampuses(campusesJson.data);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load settings from server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${API_URL}/settings`, { headers: { Accept: "application/json" } }).then((r) =>
        r.json(),
      ),
      fetch(`${API_URL}/campuses`, { headers: { Accept: "application/json" } }).then((r) =>
        r.json(),
      ),
    ])
      .then(([settingsJson, campusesJson]) => {
        if (!active) return;
        if (settingsJson?.success && settingsJson.data?.values) {
          const vals = settingsJson.data.values;
          setSettings({
            university_name: vals.university_name ?? DEFAULT_SETTINGS.university_name,
            university_short_name:
              vals.university_short_name ?? DEFAULT_SETTINGS.university_short_name,
            contact_email: vals.contact_email ?? DEFAULT_SETTINGS.contact_email,
            contact_phone: vals.contact_phone ?? DEFAULT_SETTINGS.contact_phone,
            address: vals.address ?? DEFAULT_SETTINGS.address,
            passing_grade: vals.passing_grade ?? DEFAULT_SETTINGS.passing_grade,
          });
        }
        if (campusesJson?.success && Array.isArray(campusesJson.data)) {
          setCampuses(campusesJson.data);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Unable to connect to the server.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        settings: Object.entries(settings).map(([key, value]) => ({
          key,
          value,
          group: "general",
          type: key === "passing_grade" ? "number" : "text",
          is_public: true,
        })),
      };

      const res = await fetch(`${API_URL}/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to save settings.");
      }

      setMessage("System settings saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const openAddCampus = () => {
    setEditingCampus(null);
    setCampusForm({
      name: "",
      code: "",
      address: "",
      phone: "",
      email: "",
      is_active: true,
    });
    setShowCampusModal(true);
  };

  const openEditCampus = (campus: Campus) => {
    setEditingCampus(campus);
    setCampusForm({
      name: campus.name,
      code: campus.code,
      address: campus.address ?? "",
      phone: campus.phone ?? "",
      email: campus.email ?? "",
      is_active: campus.is_active,
    });
    setShowCampusModal(true);
  };

  const handleSaveCampus = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCampus(true);
    setError("");
    setMessage("");

    try {
      const url = editingCampus
        ? `${API_URL}/campuses/${editingCampus.id}`
        : `${API_URL}/campuses`;
      const method = editingCampus ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(campusForm),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to save campus.");
      }

      setShowCampusModal(false);
      setMessage(
        editingCampus ? "Campus updated successfully." : "Campus added successfully.",
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save campus.");
    } finally {
      setSavingCampus(false);
    }
  };

  const handleDeleteCampus = async (campus: Campus) => {
    if (!window.confirm(`Delete campus "${campus.name}"?`)) return;
    setError("");
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/campuses/${campus.id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to delete campus.");
      }
      setMessage("Campus deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete campus.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{t("settings_title")}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {t("settings_subtitle")}
        </p>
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

      {/* Brand Identity & Color Guideline */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-4">
            <UniversityLogo size={56} variant="symbol" />
            <div>
              <h2 className="text-lg font-bold text-[#101C35]">
                {lang === "km"
                  ? BRAND_GUIDELINE.nameKm
                  : BRAND_GUIDELINE.nameEn}{" "}
                <span className="ml-1 rounded bg-[#EAF4FA] px-2 py-0.5 text-xs font-bold text-[#101C35]">
                  {BRAND_GUIDELINE.shortNameEn}
                </span>
              </h2>
              <p className="text-xs font-semibold text-[#16B9E8]">
                {lang === "km"
                  ? BRAND_GUIDELINE.taglineKm
                  : BRAND_GUIDELINE.taglineEn}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {lang === "km"
                  ? "គោលការណ៍ណែនាំ Logo និងពណ៌ផ្លូវការ (ZENO Logo Design Guideline)"
                  : "Official ZENO University Brand Identity, Logo Variations & Color Palette"}
              </p>
            </div>
          </div>
        </div>

        {/* 4 Logo Variations */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-center">
            <UniversityLogo size={48} variant="symbol" />
            <p className="mt-2.5 text-xs font-semibold text-slate-700">
              01. Symbol Logo
            </p>
            <p className="text-[11px] text-slate-400">Favicon, App Icon, Profile</p>
          </div>
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-center">
            <UniversityLogo size={42} variant="horizontal" />
            <p className="mt-2.5 text-xs font-semibold text-slate-700">
              02. Horizontal Logo
            </p>
            <p className="text-[11px] text-slate-400">Navbar & Header</p>
          </div>
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-center">
            <UniversityLogo size={44} variant="stacked" />
            <p className="mt-2 text-xs font-semibold text-slate-700">
              03. Stacked Logo
            </p>
            <p className="text-[11px] text-slate-400">Poster & Cover</p>
          </div>
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#101C35] p-4 text-center">
            <UniversityLogo size={42} variant="dark" />
            <p className="mt-2.5 text-xs font-semibold text-white">
              04. Dark Background Logo
            </p>
            <p className="text-[11px] text-slate-300">Dark Mode & Footer</p>
          </div>
        </div>

        {/* Color Palette */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BRAND_GUIDELINE.colors.map((c) => (
            <div
              key={c.hex}
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
            >
              <div
                className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 shadow-inner"
                style={{ backgroundColor: c.hex }}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {c.name}
                </p>
                <p className="font-mono text-xs font-medium text-slate-500">
                  {c.hex}
                </p>
                <p className="truncate text-[11px] text-slate-400">{c.usage}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* General Settings */}
        <form
          onSubmit={handleSaveSettings}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                {t("general_config")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("general_config_sub")}
              </p>
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-slate-400">Loading settings...</p>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t("university_name")}
                  </label>
                  <input
                    type="text"
                    value={settings.university_name}
                    onChange={(e) =>
                      setSettings({ ...settings, university_name: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t("short_name")}
                  </label>
                  <input
                    type="text"
                    value={settings.university_short_name}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        university_short_name: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t("contact_email")}
                  </label>
                  <input
                    type="email"
                    value={settings.contact_email}
                    onChange={(e) =>
                      setSettings({ ...settings, contact_email: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t("contact_phone")}
                  </label>
                  <input
                    type="text"
                    value={settings.contact_phone}
                    onChange={(e) =>
                      setSettings({ ...settings, contact_phone: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t("address")}
                </label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) =>
                    setSettings({ ...settings, address: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t("passing_grade")}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={settings.passing_grade}
                  onChange={(e) =>
                    setSettings({ ...settings, passing_grade: e.target.value })
                  }
                  className="w-40 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save size={16} />
                  {savingSettings ? t("saving") : t("save_settings")}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Campus Management */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">{t("campuses")}</h2>
              <p className="text-xs text-slate-500">
                {t("campuses_sub")}
              </p>
            </div>
            <button
              onClick={openAddCampus}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Plus size={16} />
              {t("add_campus")}
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-slate-400">Loading campuses...</p>
          ) : campuses.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-8 text-center">
              <Building2 size={28} className="mx-auto text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">No campuses found.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {campuses.map((campus) => (
                <div
                  key={campus.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800">
                        {campus.name}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {campus.code}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          campus.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {campus.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {campus.address || "No address provided"}
                      {campus.phone ? ` • ${campus.phone}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditCampus(campus)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                      title="Edit Campus"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteCampus(campus)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      title="Delete Campus"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Campus Modal */}
      {showCampusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-800">
                {editingCampus ? "Edit Campus" : "Add Campus"}
              </h3>
              <button
                onClick={() => setShowCampusModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCampus} className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Campus Name *
                </label>
                <input
                  type="text"
                  required
                  value={campusForm.name}
                  onChange={(e) =>
                    setCampusForm({ ...campusForm, name: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Campus Code *
                </label>
                <input
                  type="text"
                  required
                  value={campusForm.code}
                  onChange={(e) =>
                    setCampusForm({ ...campusForm, code: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Address
                </label>
                <input
                  type="text"
                  value={campusForm.address}
                  onChange={(e) =>
                    setCampusForm({ ...campusForm, address: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={campusForm.phone}
                    onChange={(e) =>
                      setCampusForm({ ...campusForm, phone: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={campusForm.email}
                    onChange={(e) =>
                      setCampusForm({ ...campusForm, email: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={campusForm.is_active}
                  onChange={(e) =>
                    setCampusForm({ ...campusForm, is_active: e.target.checked })
                  }
                  className="rounded border-slate-300"
                />
                Active Campus
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCampusModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCampus}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {savingCampus ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
