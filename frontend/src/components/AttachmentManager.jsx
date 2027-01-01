import { useEffect, useRef, useState } from 'react';
import { Download, File, Lock, Trash2, Upload, X } from 'lucide-react';
import { api } from '../api';
import { formatDateTime } from '../utils/format';
import UnavailableState from './UnavailableState';


const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = ['pdf', 'txt', 'docx', 'png', 'jpg', 'jpeg', 'webp'];

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function hasSupportedExtension(file) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  return ACCEPTED_EXTENSIONS.includes(extension);
}

export default function AttachmentManager({ investigationId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [reload, setReload] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setListError('');
    setItems([]);
    api.listAttachments(investigationId)
      .then((attachments) => {
        if (active) setItems(attachments);
      })
      .catch((requestError) => {
        if (active) setListError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [investigationId, reload]);

  function chooseFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setSuccess('');
    if (!hasSupportedExtension(file)) {
      setSelectedFile(null);
      setActionError('Choose a PDF, TXT, DOCX, PNG, JPG, JPEG, or WEBP file.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setSelectedFile(null);
      setActionError('The file exceeds the 10 MB attachment limit.');
      return;
    }
    setSelectedFile(file);
    setActionError('');
  }

  async function uploadFile(event) {
    event.preventDefault();
    if (!selectedFile) {
      setActionError('Choose a file before uploading.');
      return;
    }
    setUploading(true);
    setProgress(0);
    setActionError('');
    setSuccess('');
    try {
      const created = await api.uploadAttachment(
        investigationId,
        selectedFile,
        description,
        setProgress,
      );
      if (created) {
        setItems((current) => [created, ...current.filter((item) => item.id !== created.id)]);
      } else {
        setReload((current) => current + 1);
      }
      setSelectedFile(null);
      setDescription('');
      setSuccess('Attachment uploaded and saved privately.');
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function downloadFile(attachment) {
    setDownloadingId(attachment.id);
    setActionError('');
    setSuccess('');
    try {
      const { blob, filename } = await api.downloadAttachment(investigationId, attachment.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSuccess(`Download started for ${attachment.original_filename}.`);
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setDownloadingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteCandidate) return;
    const attachment = deleteCandidate;
    setDeleting(true);
    setActionError('');
    setSuccess('');
    try {
      await api.deleteAttachment(investigationId, attachment.id);
      setItems((current) => current.filter((item) => item.id !== attachment.id));
      setDeleteCandidate(null);
      setSuccess('Attachment deleted.');
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="attachments-section" aria-labelledby="attachments-section-title">
      <div className="section-heading attachments-heading">
        <div>
          <h3 id="attachments-section-title">Attachments</h3>
          <p className="hint"><Lock size={14} aria-hidden="true" /> Private files are available only to this investigation’s owner. Maximum 10 MB per file.</p>
        </div>
      </div>

      <form className="attachment-upload-form" onSubmit={uploadFile}>
        <div className="field">
          <label htmlFor="attachment-file">Choose a file</label>
          <input
            ref={fileInputRef}
            id="attachment-file"
            type="file"
            accept=".pdf,.txt,.docx,.png,.jpg,.jpeg,.webp"
            onChange={chooseFile}
            disabled={uploading}
          />
          <p className="hint">PDF, TXT, DOCX, PNG, JPG, JPEG, or WEBP.</p>
        </div>
        {selectedFile && (
          <div className="selected-attachment">
            <File size={17} aria-hidden="true" />
            <span><strong>{selectedFile.name}</strong><small>{formatFileSize(selectedFile.size)}</small></span>
            <button type="button" className="icon-button" aria-label="Remove selected file" onClick={() => setSelectedFile(null)} disabled={uploading}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="field">
          <label htmlFor="attachment-description">Description (optional)</label>
          <textarea id="attachment-description" rows={2} maxLength={5000} value={description} onChange={(event) => setDescription(event.target.value)} disabled={uploading} placeholder="Explain why this file is relevant" />
        </div>
        {uploading && (
          <div className="upload-progress" role="status">
            <label htmlFor="attachment-upload-progress">Uploading {selectedFile?.name}</label>
            <progress id="attachment-upload-progress" max="100" value={progress} />
            <span>{progress}% transferred; success is confirmed after the server saves the file.</span>
          </div>
        )}
        <button type="submit" className="button button-primary" disabled={uploading || !selectedFile}>
          <Upload size={17} aria-hidden="true" />
          {uploading ? 'Uploading…' : 'Upload attachment'}
        </button>
      </form>

      {actionError && <p className="error" role="alert">{actionError}</p>}
      {success && <p className="success-message" role="status">{success}</p>}

      {loading ? (
        <p className="hint" role="status">Loading attachments…</p>
      ) : listError ? (
        <div className="history-error">
          <p className="error" role="alert">{listError}</p>
          <button type="button" className="button button-secondary" onClick={() => setReload((current) => current + 1)}>Try again</button>
        </div>
      ) : items.length === 0 ? (
        <UnavailableState title="No attachments yet">Upload source material to keep it privately with this investigation.</UnavailableState>
      ) : (
        <ul className="attachment-list">
          {items.map((item) => (
            <li className="attachment-card" key={item.id}>
              <div className="attachment-card-header">
                <span className="attachment-file-icon"><File size={19} aria-hidden="true" /></span>
                <div>
                  <h4>{item.original_filename}</h4>
                  <p className="hint">{item.mime_type} · {formatFileSize(item.size_bytes)}</p>
                </div>
                <span className="badge badge-neutral">{item.upload_status}</span>
              </div>
              <div className="attachment-meta">
                <span>Uploaded {formatDateTime(item.created_at)}</span>
                {item.description && <span>{item.description}</span>}
              </div>
              <div className="attachment-card-actions">
                <button type="button" className="button button-secondary" onClick={() => downloadFile(item)} disabled={downloadingId === item.id}>
                  <Download size={16} aria-hidden="true" />
                  {downloadingId === item.id ? 'Preparing download…' : 'Download'}
                </button>
                <button type="button" className="button button-ghost attachment-delete-button" onClick={() => {
                  setDeleteCandidate(item);
                  setActionError('');
                  setSuccess('');
                }}>
                  <Trash2 size={16} aria-hidden="true" />Delete
                </button>
              </div>
              {deleteCandidate?.id === item.id && (
                <div className="delete-confirmation attachment-delete-confirmation" role="group" aria-label="Confirm attachment deletion">
                  <p><strong>Delete this attachment?</strong> The stored file and its metadata will be removed. This cannot be undone.</p>
                  <div className="management-actions">
                    <button type="button" className="button button-secondary" onClick={() => setDeleteCandidate(null)} disabled={deleting}>Cancel</button>
                    <button type="button" className="button button-danger" onClick={confirmDelete} disabled={deleting}>
                      <Trash2 size={16} aria-hidden="true" />{deleting ? 'Deleting…' : 'Delete attachment'}
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
