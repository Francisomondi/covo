
import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Upload,
  Eye,
  Trash2,
  LogOut,
  Utensils,
  Martini,
  Coffee,
  GlassWater,
  Wine,
  FolderOpen,
  RefreshCw,
  X,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
const MAX_PDF_SIZE = 50 * 1024 * 1024;

import {
  getAdminMenus,
  uploadMenu,
  previewMenu,
  updateMenuStatus,
  deleteMenu,
} from "../services/menuService";

import PermanentQrCode from "../components/PermanentQrCode";

const CATEGORIES = [
  {
    value: "FOOD",
    label: "Food",
    description: "Meals, snacks and food selections",
    icon: Utensils,
  },
  {
    value: "DRINKS",
    label: "Drinks",
    description: "Beers, spirits, soft drinks and refreshments",
    icon: GlassWater,
  },
  {
    value: "COCKTAIL",
    label: "Cocktails",
    description: "Classic cocktails and signature mixes",
    icon: Martini,
  },
  {
    value: "WINES",
    label: "Wines",
    description: "Red, white, rosé and sparkling wines",
    icon: Wine,
  },
  {
    value: "SHISHA",
    label: "Shisha",
    description: "Shisha flavours and available packages",
    icon: Coffee,
  },
];

const formatFileSize = (bytes) => {
  if (!bytes) return "Unknown size";

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const AdminDashboard = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("FOOD");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);

  const [previewUrl, setPreviewUrl] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadMenus = useCallback(async () => {
    try {
      const response = await getAdminMenus();
      setMenus(response.menus);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load menus."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenus();
  }, [loadMenus]);

  const handleUpload = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!file) {
      setError("Please select a PDF file.");
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Only PDF files are accepted.");
      return;
    }

  if (file.size > MAX_PDF_SIZE) {
    setError("The PDF must not exceed 50 MB.");
    return;
  }

    const existingMenu = menus.find(
      (menu) => menu.category === category
    );

    if (
      existingMenu &&
      !window.confirm(
        `This will replace the existing ${existingMenu.title}. Continue?`
      )
    ) {
      return;
    }

    const formData = new FormData();

    formData.append("title", title);
    formData.append("category", category);
    formData.append("description", description);
    formData.append("file", file);

    setSubmitting(true);

    try {
      const response = await uploadMenu(formData);

      setSuccess(response.message);

      setTitle("");
      setDescription("");
      setFile(null);

      const fileInput = document.getElementById("menu-file");

      if (fileInput) fileInput.value = "";

      await loadMenus();
    } catch (error) {
      console.error("UPLOAD FAILED:", error);

      setError(
        error.response?.data?.message ||
        error.message ||
        "Menu upload failed. Please try again."
      );
    }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePreview = async (menu) => {
    setError("");
    setActionId(menu.id);

    try {
      const response = await previewMenu(menu.id);

      setPreviewTitle(menu.title);
      setPreviewUrl(response.previewUrl);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to preview this menu."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleStatusChange = async (menu) => {
    setError("");
    setSuccess("");
    setActionId(menu.id);

    const nextStatus =
      menu.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      const response = await updateMenuStatus(
        menu.id,
        nextStatus
      );

      setSuccess(response.message);
      await loadMenus();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update menu status."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (menu) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${menu.title}? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setActionId(menu.id);

    try {
      const response = await deleteMenu(menu.id);

      setSuccess(response.message);
      await loadMenus();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete menu."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/admin/login", { replace: true });
    } catch {
      setError("Unable to log out. Please try again.");
    }
  };

  const activeMenus = menus.filter(
    (menu) => menu.status === "ACTIVE"
  ).length;

  const closePreview = () => {
    setPreviewUrl("");
    setPreviewTitle("");
  };

  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <img
            src="/images/covo.jfif"
            alt="COVO NBO"
            className="dashboard-logo"
          />

          <div>
            <strong>COVO NBO</strong>
            <p>Menu Management</p>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <main className="dashboard-content">
        <section className="welcome-section">
          <p className="eyebrow">COVO NBO ADMINISTRATION</p>

          <h1>Menu Management</h1>

          <p className="muted">
            Welcome, {admin?.name}. Manage your five digital
            menu categories from one place.
          </p>
        </section>

        <section className="dashboard-stats">
          <div className="stat-card">
            <FolderOpen />

            <div>
              <span>Menu categories</span>
              <h2>{CATEGORIES.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <FileText />

            <div>
              <span>Uploaded menus</span>
              <h2>{menus.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <CheckCircle2 />

            <div>
              <span>Active menus</span>
              <h2>{activeMenus}</h2>
            </div>
          </div>
        </section>

        <PermanentQrCode />

        {error && (
          <div className="notification error-notification">
            <AlertCircle size={18} />
            {error}

            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="notification success-notification">
            <CheckCircle2 size={18} />
            {success}

            <button onClick={() => setSuccess("")}>
              <X size={16} />
            </button>
          </div>
        )}

        <section className="dashboard-panel upload-panel">
          <div className="section-heading">
            <div>
              <h2>Upload a menu</h2>

              <p className="muted">
                Upload a PDF for a new category or replace an
                existing menu.
              </p>
            </div>

            <div className="panel-icon">
              <Upload size={24} />
            </div>
          </div>

          <form
            className="menu-upload-form"
            onSubmit={handleUpload}
          >
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="menu-title">
                  Menu title
                </label>

                <input
                  id="menu-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Main Food Menu"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="menu-category">
                  Menu category
                </label>

                <select
                  id="menu-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((item) => (
                    <option
                      key={item.value}
                      value={item.value}
                    >
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="menu-description">
                Description (optional)
              </label>

              <textarea
                id="menu-description"
                rows="3"
                maxLength={500}
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                placeholder="Briefly describe this menu..."
              />
            </div>

            <div className="form-field">
              <label htmlFor="menu-file">
                PDF document
              </label>

              <div className="file-upload-box">
                <FileText size={28} />

                <input
                  id="menu-file"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(e) =>
                    setFile(e.target.files?.[0] || null)
                  }
                  required
                />

              <p>
                {file
                  ? `${file.name} (${formatFileSize(file.size)})`
                  : "Choose a PDF file (maximum 50 MB)"}
              </p>
              </div>
            </div>

            <button
              className="primary-button upload-button"
              type="submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    className="spin-icon"
                    size={18}
                  />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload menu
                </>
              )}
            </button>
          </form>
        </section>

        <section className="menu-management-section">
          <div className="section-heading">
            <div>
              <h2>Your menus</h2>

              <p className="muted">
                Manage each menu independently.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={() => {
                setLoading(true);
                loadMenus();
              }}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="empty-state">
              <LoaderCircle
                className="spin-icon"
                size={28}
              />
              <p>Loading menus...</p>
            </div>
          ) : (
            <div className="menu-grid">
              {CATEGORIES.map((item) => {
                const menu = menus.find(
                  (entry) => entry.category === item.value
                );

                const Icon = item.icon;

                return (
                  <article
                    className="menu-card"
                    key={item.value}
                  >
                    <div className="menu-card-top">
                      <div className="menu-category-icon">
                        <Icon size={23} />
                      </div>

                      {menu ? (
                        <span
                          className={`status-pill ${
                            menu.status === "ACTIVE"
                              ? "status-active"
                              : "status-inactive"
                          }`}
                        >
                          {menu.status}
                        </span>
                      ) : (
                        <span className="status-pill status-empty">
                          NOT UPLOADED
                        </span>
                      )}
                    </div>

                    <h3>{item.label}</h3>

                    <p className="muted">
                      {menu?.title || item.description}
                    </p>

                    {menu ? (
                      <>
                        <div className="menu-file-info">
                          <FileText size={16} />

                          <div>
                            <strong>PDF document</strong>
                            <span>
                              {formatFileSize(menu.fileSize)}
                            </span>
                          </div>
                        </div>

                        <p className="menu-date">
                          Updated {formatDate(menu.updatedAt)}
                        </p>

                        <div className="menu-card-actions">
                          <button
                            className="preview-button"
                            onClick={() => handlePreview(menu)}
                            disabled={actionId === menu.id}
                          >
                            <Eye size={16} />
                            Preview
                          </button>

                          <button
                            className="icon-action"
                            title={
                              menu.status === "ACTIVE"
                                ? "Deactivate menu"
                                : "Activate menu"
                            }
                            onClick={() =>
                              handleStatusChange(menu)
                            }
                            disabled={actionId === menu.id}
                          >
                            {menu.status === "ACTIVE"
                              ? "Deactivate"
                              : "Activate"}
                          </button>

                          <button
                            className="delete-button"
                            title="Delete menu"
                            onClick={() => handleDelete(menu)}
                            disabled={actionId === menu.id}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="menu-empty-message">
                        <p>No PDF uploaded yet.</p>

                        <button
                          className="text-action"
                          onClick={() => {
                            setCategory(item.value);
                            setTitle(item.label);
                            document
                              .getElementById("menu-title")
                              ?.scrollIntoView({
                                behavior: "smooth",
                                block: "center",
                              });
                          }}
                        >
                          Upload this menu
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {previewUrl && (
        <div
          className="preview-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closePreview();
            }
          }}
        >
          <div className="preview-modal">
            <div className="preview-header">
              <div>
                <h3>{previewTitle}</h3>
                <p>PDF menu preview</p>
              </div>

              <button
                onClick={closePreview}
                aria-label="Close preview"
              >
                <X size={22} />
              </button>
            </div>

            <iframe
              src={previewUrl}
              title={previewTitle}
              className="pdf-preview-frame"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
