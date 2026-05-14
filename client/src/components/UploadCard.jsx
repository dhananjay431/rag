import {UploadCloud, FileText, Loader2} from "lucide-react";

export function UploadCard({status, indexed, onUpload, uploading}) {
  return (
    <section className="panel p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950 dark:text-white">
            <FileText size={20} /> Knowledge source
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Upload a PDF or use the indexed <code>background_slides.pdf</code>.
          </p>
        </div>
        <span className={`badge ${indexed ? "badge-success" : "badge-warn"}`}>
          {indexed ? "Indexed" : "Not indexed"}
        </span>
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-primary-400 hover:bg-primary-50 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800">
        {uploading ? (
          <Loader2 className="animate-spin text-primary-500" />
        ) : (
          <UploadCloud className="text-primary-500" />
        )}
        <span className="mt-3 font-medium text-slate-800 dark:text-slate-100">
          Choose PDF
        </span>
        <span className="text-xs text-slate-500">
          Max upload size is configurable in .env
        </span>
        <input
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
        />
      </label>

      {status && (
        <p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-700 dark:bg-slate-900 dark:text-slate-300">
          {status}
        </p>
      )}
    </section>
  );
}
