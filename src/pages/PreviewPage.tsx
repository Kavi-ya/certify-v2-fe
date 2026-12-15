import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AlertCircle, Ban, CheckCircle2, Loader2, RotateCcw, ShieldCheck, X } from "lucide-react";
import PDFViewer from "../components/PDFViewer";
import CertificateVerificationPanel from "../components/CertificateVerificationPanel";
import RevokeCertificateModal, { type RevokeAction } from "../components/RevokeCertificateModal";
import { AdminRequestError, setCertificateRevoked } from "../lib/adminCertificates";
import { useAuth } from "../lib/useAuth";
import {
  fetchCertificateVerification,
  type CertificateVerification,
} from "../lib/certificateVerification";

const API = import.meta.env.VITE_PUBLIC_BACKEND_API;

const NOT_FOUND_MESSAGE = "Certificate not found. Please check the ID and try again.";
const REVOKED_MESSAGE = "This certificate has been revoked and is no longer valid.";
const PREVIEW_FAILED_MESSAGE =
  "The certificate details are shown above, but its PDF preview could not be generated right now. Please try again later.";

function PreviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const certificateId = id || "Not provided";
  const [certificateBlob, setCertificateBlob] = useState<Blob>();
  const [certificateImg, setCertificateImg] = useState<string>("");
  const [verification, setVerification] = useState<CertificateVerification | null>(null);
  // True when the preview endpoint says 410 but the details could not be loaded.
  const [revokedWithoutDetails, setRevokedWithoutDetails] = useState(false);
  const [previewError, setPreviewError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  // Admin-only: revoke/restore. Bumping reloadKey loads the certificate again.
  const { isAdmin, promptSignIn } = useAuth();
  const [reloadKey, setReloadKey] = useState(0);
  const [adminAction, setAdminAction] = useState<RevokeAction | null>(null);
  const [adminMessage, setAdminMessage] = useState<{ kind: "success" | "error"; text: string } | null>(
    null,
  );

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";

    const loadCertificate = async () => {
      try {
        setLoading(true);
        setError("");
        setPreviewError("");
        setVerification(null);
        setRevokedWithoutDetails(false);
        setCertificateImg("");
        setCertificateBlob(undefined);

        // 1. Public details first: they decide what the page shows.
        const result = await fetchCertificateVerification(certificateId, controller.signal);

        if (result.status === "not-found") {
          setError(NOT_FOUND_MESSAGE);
          return;
        }

        const details = result.status === "found" ? result.certificate : null;
        setVerification(details);

        // Revoked: show the details only, no PDF and no download.
        if (details?.revoked) return;

        // 2. Valid certificate (or details unavailable): load the PDF preview.
        const response = await fetch(
          `${API}/certificate/${encodeURIComponent(certificateId)}/preview`,
          { signal: controller.signal },
        );

        if (response.status === 404) {
          setVerification(null);
          setError(NOT_FOUND_MESSAGE);
          return;
        }

        if (response.status === 410) {
          // Revoked between the two requests, or details were unavailable.
          if (details) {
            setVerification({ ...details, revoked: true, is_valid: false });
          } else {
            setRevokedWithoutDetails(true);
          }
          return;
        }

        if (!response.ok) {
          // 400 = preview generation failed. Keep showing the details if we have them.
          if (details) {
            setPreviewError(PREVIEW_FAILED_MESSAGE);
          } else {
            setError("The certificate preview could not be loaded. Please try again later.");
          }
          return;
        }

        const rawBlob = await response.blob();
        const blob = new Blob([rawBlob], { type: "application/pdf" });
        objectUrl = URL.createObjectURL(blob);
        setCertificateImg(objectUrl);
        setCertificateBlob(blob);
      } catch (fetchError) {
        if (fetchError instanceof Error && fetchError.name === "AbortError") {
          return;
        }
        setError(
          `Error fetching certificate: ${fetchError instanceof Error ? fetchError.message : String(fetchError)}`
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadCertificate();

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [certificateId, reloadKey]);

  const handleDownload = () => {
    if (!certificateBlob) return;
    const fileUrl = URL.createObjectURL(certificateBlob);
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = `certificate-${certificateId}.pdf`;
    link.click();
    URL.revokeObjectURL(fileUrl);
  };

  const isRevoked = Boolean(verification?.revoked) || revokedWithoutDetails;

  const confirmAdminAction = async (reason: string) => {
    if (!adminAction) return;
    const revoking = adminAction === "revoke";
    try {
      const result = await setCertificateRevoked(certificateId, revoking, reason);
      setAdminMessage({ kind: "success", text: result.message });
      setAdminAction(null);
      setReloadKey((n) => n + 1);
    } catch (err) {
      if (err instanceof AdminRequestError && (err.status === 404 || err.status === 401)) {
        setAdminAction(null);
        setAdminMessage({ kind: "error", text: err.message });
        if (err.status === 401) promptSignIn();
        else setReloadKey((n) => n + 1);
        return;
      }
      throw err; // shown inside the dialog
    }
  };

  const showAdminPanel = isAdmin && !loading && !error && (verification || revokedWithoutDetails);

  return (
    <section className="flex-1 bg-[#FAFAFA] flex flex-col items-center px-3 pt-7.5 sm:pt-[52px] pb-9 sm:pb-[48px] font-['Poppins',system-ui,sans-serif]">
      <h1 className="m-0 font-semibold text-[24px] sm:text-[45px] leading-[1.2] text-black text-center">
        Certificate Preview
      </h1>

      <div className="w-full max-w-[675px] mt-6 sm:mt-[52px] flex flex-col items-center">
        {loading && (
          <div className="flex items-center gap-2.25 py-12 text-[#6D6D6D] text-[14px]">
            <Loader2 className="w-3.75 h-3.75 animate-spin text-[#F47624]" />
            Loading certificate…
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center gap-4.5 py-7.5 text-center">
            <p className="m-0 py-3 px-4.5 bg-[#FDF0EF] text-[#C0392B] rounded-[4px] border border-[#F5C6C2] text-[12px]">
              {error}
            </p>
            <button
              onClick={() => navigate("/")}
              className="h-[36px] px-6 rounded-[3px] border-none bg-[#F47624] text-white text-[14px] font-medium cursor-pointer transition-colors hover:bg-[#E36614]"
            >
              Try another ID
            </button>
          </div>
        )}

        {adminMessage && !loading && (
          <div
            role={adminMessage.kind === "error" ? "alert" : "status"}
            className={`w-full mb-4 flex items-start gap-2 px-3 py-2.5 rounded-[6px] text-[13px] border ${
              adminMessage.kind === "success"
                ? "bg-[#EEF8F0] border-[#BFE3C7] text-[#1E7B34]"
                : "bg-[#fdf0ef] border-[#f5c6c2] text-[#c0392b]"
            }`}
          >
            {adminMessage.kind === "success" ? (
              <CheckCircle2 size={16} className="shrink-0 mt-[1px]" />
            ) : (
              <AlertCircle size={16} className="shrink-0 mt-[1px]" />
            )}
            <span className="flex-1">{adminMessage.text}</span>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setAdminMessage(null)}
              className="p-0 bg-transparent border-none text-current cursor-pointer opacity-70 hover:opacity-100"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {showAdminPanel && (
          <div
            id="admin-revoke-panel"
            className="w-full mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 rounded-[10px] bg-white border border-dashed border-[#F7D3B8]"
          >
            <span className="flex items-center gap-2 text-[13px] text-[#0F172A]">
              <ShieldCheck size={16} className="text-[#F47624] shrink-0" />
              Admin: this certificate is{" "}
              <strong className={isRevoked ? "text-[#c0392b]" : "text-[#1E7B34]"}>
                {isRevoked ? "revoked" : "active"}
              </strong>
            </span>
            {isRevoked ? (
              <button
                id="admin-restore-button"
                type="button"
                onClick={() => setAdminAction("restore")}
                className="self-start sm:self-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] border border-[#BFE3C7] bg-white text-[12px] font-medium text-[#1E7B34] cursor-pointer hover:bg-[#EEF8F0]"
              >
                <RotateCcw size={13} /> Restore
              </button>
            ) : (
              <button
                id="admin-revoke-button"
                type="button"
                onClick={() => setAdminAction("revoke")}
                className="self-start sm:self-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] border border-[#f5c6c2] bg-white text-[12px] font-medium text-[#c0392b] cursor-pointer hover:bg-[#fdf0ef]"
              >
                <Ban size={13} /> Revoke
              </button>
            )}
          </div>
        )}

        {!loading && !error && (
          <>
            {/* The certificate itself comes first; its details follow below. */}
            {certificateImg && !isRevoked && (
              <>
                <div className="w-full h-[min(46.5vw,450px)] min-h-[165px]">
                  <PDFViewer url={certificateImg} />
                </div>

                <button
                  id="download-certificate-button"
                  onClick={handleDownload}
                  className="mt-6 sm:mt-8 w-full max-w-[315px] h-[42px] sm:h-[51px] rounded-[3px] border-none bg-[#F47624] text-white text-[15px] sm:text-[21px] font-medium cursor-pointer transition-colors hover:bg-[#E36614] active:scale-[0.99]"
                >
                  Download as PDF
                </button>
              </>
            )}

            {previewError && !isRevoked && (
              <p
                role="status"
                className="m-0 w-full flex items-start gap-2 py-3 px-4.5 bg-[#FFF8F3] text-[#A35214] rounded-[4px] border border-[#F7D3B8] text-[13px]"
              >
                <AlertCircle size={15} className="shrink-0 mt-[2px]" />
                {previewError}
              </p>
            )}

            {revokedWithoutDetails && (
              <p
                role="alert"
                className="m-0 flex items-center gap-2 py-3 px-4.5 bg-[#FDF0EF] text-[#C0392B] rounded-[4px] border border-[#F5C6C2] text-[13px]"
              >
                <Ban size={15} className="shrink-0" />
                {REVOKED_MESSAGE}
              </p>
            )}

            {verification && (
              <div
                className={`w-full ${
                  (certificateImg && !isRevoked) || (previewError && !isRevoked)
                    ? "mt-8 sm:mt-10"
                    : ""
                }`}
              >
                <CertificateVerificationPanel certificate={verification} />
              </div>
            )}
          </>
        )}
      </div>

      {adminAction && (
        <RevokeCertificateModal
          action={adminAction}
          certificateId={certificateId}
          recipientName={verification?.recipient_name}
          onConfirm={confirmAdminAction}
          onClose={() => setAdminAction(null)}
        />
      )}
    </section>
  );
}

export default PreviewPage;