
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Download,
  QrCode,
  RefreshCw,
  Printer,
} from "lucide-react";

const PermanentQrCode = () => {
  const [qrImage, setQrImage] = useState("");
  const [menuUrl, setMenuUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const generateQrCode = async () => {
    try {
      setLoading(true);
      setError("");

      const url = `${window.location.origin}/menu`;

      const image = await QRCode.toDataURL(url, {
        errorCorrectionLevel: "H",
        type: "image/png",
        width: 1200,
        margin: 4,
        color: {
          dark: "#0D3D27",
          light: "#FFFFFF",
        },
      });

      setMenuUrl(url);
      setQrImage(image);
    } catch (err) {
      console.error("QR generation failed:", err);
      setError("Unable to generate the QR code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const downloadPng = () => {
    if (!qrImage) return;

    const link = document.createElement("a");
    link.href = qrImage;
    link.download = "covo-nbo-menu-qr.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const downloadSvg = async () => {
    try {
      if (!menuUrl) return;

      const svg = await QRCode.toString(menuUrl, {
        type: "svg",
        errorCorrectionLevel: "H",
        width: 1200,
        margin: 4,
        color: {
          dark: "#0D3D27",
          light: "#FFFFFF",
        },
      });

      const blob = new Blob([svg], {
        type: "image/svg+xml;charset=utf-8",
      });

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = "covo-nbo-menu-qr.svg";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      console.error("SVG download failed:", err);
      setError("Unable to download the SVG file.");
    }
  };

  const printQrCode = () => {
    if (!qrImage) return;
    window.print();
  };

  useEffect(() => {
    generateQrCode();
  }, []);

  return (
    <section className="qr-management-section">
      <div className="section-heading">
        <div>
          <h2>Permanent Menu QR Code</h2>
          <p>
            One QR code for customers to access all COVO NBO menus.
          </p>
        </div>

        <QrCode size={23} />
      </div>

      <div className="qr-management-card">
        <div className="qr-information">
          <span className="qr-status">
            <span className="qr-status-dot" />
            Permanent menu link
          </span>

          <h3>Scan to explore our menu</h3>

          <p>
            Customers can scan this code to explore our Food,
            Drinks, Cocktails, Wines and Shisha menus.
          </p>

          <div className="qr-url">
            <span>Menu address</span>
            <strong>{menuUrl || "Generating menu address..."}</strong>
          </div>

          <div className="qr-download-actions">
            <button
              type="button"
              className="qr-download-button"
              onClick={downloadPng}
              disabled={!qrImage}
            >
              <Download size={17} />
              Download PNG
            </button>

            <button
              type="button"
              className="qr-secondary-button"
              onClick={downloadSvg}
              disabled={!qrImage}
            >
              <Download size={17} />
              Download SVG
            </button>

            <button
              type="button"
              className="qr-print-button"
              onClick={printQrCode}
              disabled={!qrImage}
            >
              <Printer size={17} />
              Print QR
            </button>

            <button
              type="button"
              className="qr-refresh-button"
              onClick={generateQrCode}
              disabled={loading}
              aria-label="Regenerate QR code"
              title="Regenerate QR code"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        <div className="qr-image-container">
          {loading ? (
            <div className="qr-loading">
              <RefreshCw className="spin-icon" size={25} />
              <span>Generating QR code...</span>
            </div>
          ) : error ? (
            <div className="qr-error">{error}</div>
          ) : (
            <>
              <img
                src={qrImage}
                alt="COVO NBO permanent menu QR code"
                className="qr-image"
              />
              <span>SCAN TO VIEW MENU</span>
            </>
          )}
        </div>
      </div>

      <p className="qr-print-note">
        Keep this QR code. Replacing menu PDFs will not change the QR code.
      </p>

      {/* Dedicated print layout */}
      <div className="qr-print-sheet">
        <img
          src="/images/covo-logo.jpg"
          alt="COVO NBO"
          className="qr-print-logo"
        />

        <p className="qr-print-eyebrow">WELCOME TO</p>

        <h1>COVO NBO</h1>

        <p className="qr-print-heading">
          EXPLORE OUR MENU
        </p>

        <img
          src={qrImage}
          alt="Scan to view the COVO NBO menu"
          className="qr-print-image"
        />

        <h2>SCAN TO VIEW MENU</h2>

        <p className="qr-print-categories">
          FOOD · DRINKS · COCKTAILS · WINES · SHISHA
        </p>

        <p className="qr-print-url">{menuUrl}</p>

        <p className="qr-print-footer">
          GOOD VIBES. GREAT TASTE. COVO NBO.
        </p>
      </div>
    </section>
  );
};

export default PermanentQrCode;
