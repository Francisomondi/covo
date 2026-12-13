
import { useCallback, useEffect, useState } from "react";
import {
  Utensils,
  GlassWater,
  Martini,
  Wine,
  Flame,
  ArrowLeft,
  RefreshCw,
  X,
  FileText,
  LoaderCircle,
  AlertCircle,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

import {
  getPublicMenus,
  getPublicMenuPreview,
} from "../services/publicMenuService";

const CATEGORIES = [
  {
    value: "FOOD",
    label: "Food",
    description: "Meals, snacks and delicious selections.",
    icon: Utensils,
  },
  {
    value: "DRINKS",
    label: "Drinks",
    description: "Beers, spirits, soft drinks and refreshments.",
    icon: GlassWater,
  },
  {
    value: "COCKTAIL",
    label: "Cocktails",
    description: "Classic cocktails and signature mixes.",
    icon: Martini,
  },
  {
    value: "WINES",
    label: "Wines",
    description: "Explore our red, white, rosé and sparkling wines.",
    icon: Wine,
  },
  {
    value: "SHISHA",
    label: "Shisha",
    description: "Explore our available shisha flavours.",
    icon: Flame,
  },
];

const PublicMenuPage = () => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedMenu, setSelectedMenu] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  const loadMenus = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getPublicMenus();
      setMenus(response.menus || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "We couldn't load the menu. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenus();
  }, [loadMenus]);

  const openMenu = async (menu) => {
    setSelectedMenu(menu);
    setPreviewUrl("");
    setPreviewError("");
    setPreviewLoading(true);

    try {
      const response = await getPublicMenuPreview(menu.id);

      if (!response.previewUrl) {
        throw new Error("Preview link unavailable.");
      }

      setPreviewUrl(response.previewUrl);
    } catch (err) {
      setPreviewError(
        err.response?.data?.message ||
          "Unable to open this menu. Please try again."
      );
    } finally {
      setPreviewLoading(false);
    }
  };

  const closeMenu = () => {
    setSelectedMenu(null);
    setPreviewUrl("");
    setPreviewError("");
  };

  const getMenuForCategory = (category) =>
    menus.find((menu) => menu.category === category);

  return (
    <div className="public-menu-page">
      <header className="public-menu-header">
        <div className="public-menu-brand">
          <img
            src="/images/covo.jfif"
            alt="COVO NBO"
            className="public-brand-logo"
          />

          <div className="public-brand-text">
            <strong>COVO NBO</strong>
            <span>YOUR DIGITAL MENU</span>
          </div>
        </div>

        <div className="public-menu-badge">
          <span className="online-dot" />
          <span>WELCOME</span>
        </div>
      </header>

      <main className="public-menu-content">
        <section className="public-menu-hero">
          <span className="public-eyebrow">
            WELCOME TO COVO NBO
          </span>

          <h1>Explore our menu</h1>

          <p>
            Good evening! Choose a category below to discover
            our food, drinks, cocktails, wines and shisha.
          </p>

          <div className="public-hero-hint">
            <span className="public-hint-icon">
              <FileText size={16} />
            </span>
            Select a category to view its menu.
          </div>
        </section>

        <section className="public-category-section">
          <div className="public-section-heading">
            <div>
              <span className="public-eyebrow">
                FIND YOUR FAVOURITE
              </span>
              <h2>Menu categories</h2>
              <p>Choose what you would like to explore.</p>
            </div>

            <button
              type="button"
              className="public-refresh-button"
              onClick={loadMenus}
              disabled={loading}
              aria-label="Refresh menus"
              title="Refresh menus"
            >
              <RefreshCw
                size={17}
                className={loading ? "spin-icon" : ""}
              />
            </button>
          </div>

          {loading ? (
            <div className="public-menu-state">
              <LoaderCircle className="spin-icon" size={30} />
              <p>Preparing your menu...</p>
            </div>
          ) : error ? (
            <div className="public-menu-error">
              <AlertCircle size={22} />
              <p>{error}</p>

              <button type="button" onClick={loadMenus}>
                Try again
              </button>
            </div>
          ) : (
            <div className="public-category-grid">
              {CATEGORIES.map((category) => {
                const menu = getMenuForCategory(category.value);
                const Icon = category.icon;

                return (
                  <button
                    type="button"
                    key={category.value}
                    className={`public-category-card ${
                      menu ? "has-menu" : "no-menu"
                    }`}
                    disabled={!menu}
                    onClick={() => openMenu(menu)}
                  >
                    <div className="public-category-top">
                      <div className="public-category-icon">
                        <Icon size={23} strokeWidth={1.8} />
                      </div>

                      {menu ? (
                        <span className="public-available-label">
                          <CheckCircle2 size={13} />
                          Available
                        </span>
                      ) : (
                        <span className="public-coming-label">
                          Coming soon
                        </span>
                      )}
                    </div>

                    <div className="public-category-details">
                      <h3>{category.label}</h3>
                      <p>{category.description}</p>
                    </div>

                    <div className="public-category-footer">
                      <span>
                        {menu ? "Explore menu" : "Not available yet"}
                      </span>

                      {menu && <ChevronRight size={18} />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <footer className="public-menu-footer">
          <div className="public-footer-line" />
          <p>Thank you for choosing COVO NBO.</p>
          <span>Good vibes. Great experiences.</span>
        </footer>
      </main>

      {selectedMenu && (
        <div
          className="public-preview-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeMenu();
            }
          }}
        >
          <section
            className="public-preview-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedMenu.title} menu`}
          >
            <header className="public-preview-header">
              <button
                type="button"
                className="public-back-button"
                onClick={closeMenu}
              >
                <ArrowLeft size={18} />
                <span>All categories</span>
              </button>

              <button
                type="button"
                className="public-close-button"
                onClick={closeMenu}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </header>

            <div className="public-preview-title">
              <div className="public-preview-file-icon">
                <FileText size={21} />
              </div>

              <div>
                <h2>{selectedMenu.title}</h2>
                <p>
                  {selectedMenu.description || "Explore our menu"}
                </p>
              </div>
            </div>

            <div className="public-pdf-container">
              {previewLoading ? (
                <div className="public-menu-state">
                  <LoaderCircle className="spin-icon" size={30} />
                  <p>Opening your menu...</p>
                </div>
              ) : previewError ? (
                <div className="public-menu-error">
                  <AlertCircle size={22} />
                  <p>{previewError}</p>

                  <button
                    type="button"
                    onClick={() => openMenu(selectedMenu)}
                  >
                    Try again
                  </button>
                </div>
              ) : previewUrl ? (
                <iframe
                  src={previewUrl}
                  title={selectedMenu.title}
                  className="public-pdf-frame"
                />
              ) : null}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default PublicMenuPage;
