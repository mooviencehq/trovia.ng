'use client'

import { useEffect, useState } from 'react'
import { Camera, Loader2, Send } from 'lucide-react'
import api from '@/lib/api'
import { uploadFile, useApi } from '@/lib/hooks'
import { ago } from '@/lib/format'
import { EmptyState, ErrorState, Loading, toast } from './app-ui'
import { Modal } from './modal'

/**
 * Job progress feed: photos, videos and notes the hired pro posts so the client can follow
 * the work from anywhere. The pro can also post a new update from here.
 */
export function JobProgressModal({ job, onClose, canPost }: { job: any | null; onClose: () => void; canPost?: boolean }) {
  const { data, loading, error, reload } = useApi<any[]>(job ? `/jobs/${job.id}/progress` : null)
  const [note, setNote] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setNote('')
    setFiles([])
  }, [job?.id])

  const post = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!note.trim() && !files.length) return toast.error('Add a note or choose a photo or video')
    setBusy(true)
    try {
      const media = await Promise.all(
        files.map(async (file) => ({
          url: await uploadFile(file, 'trovia/progress'),
          type: file.type.startsWith('video/') ? 'video' : 'image',
        })),
      )
      await api.post(`/jobs/${job.id}/progress`, { note: note.trim() || undefined, media })
      setNote('')
      setFiles([])
      toast.success('Progress posted')
      reload()
    } catch (err) {
      toast.error(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={!!job} onClose={onClose} title={job ? `Progress · ${job.title}` : 'Progress'} width={640}>
      {job && (
        <div className="stack">
          {canPost && (
            <form className="form-grid" onSubmit={post}>
              <label className="field">
                <span className="field-label">Update for the client</span>
                <textarea
                  className="input textarea"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="What did you do today? What is left? Any issue?"
                />
              </label>
              <label className="field">
                <span className="field-label">Photos or videos</span>
                <input
                  className="input"
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  disabled={busy}
                />
                <span className="field-hint">Up to 10MB per file. Add as many as you need.</span>
              </label>
              {files.length > 0 && (
                <p className="field-hint">
                  {files.length} file{files.length === 1 ? '' : 's'} ready to upload
                </p>
              )}
              <div className="form-actions">
                <button className="btn btn-primary" disabled={busy}>
                  {busy ? <Loader2 className="spin" /> : <Send />} Post update
                </button>
              </div>
            </form>
          )}
          {loading && !data ? (
            <Loading rows={2} />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : !data?.length ? (
            <EmptyState
              icon={Camera}
              title="No progress yet"
              body={canPost ? 'Post a note or photo so the client can follow the work.' : 'Your pro has not posted any progress yet.'}
            />
          ) : (
            <div className="stack" style={{ gap: 14 }}>
              {data.map((u: any) => (
                <div key={u.id} style={{ borderTop: '1px solid var(--border, #eef3f3)', paddingTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <b>Progress update</b>
                    <small className="muted">{ago(u.createdAt)}</small>
                  </div>
                  {u.note && <p style={{ margin: '6px 0', whiteSpace: 'pre-wrap' }}>{u.note}</p>}
                  {!!u.media?.length && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8, marginTop: 8 }}>
                      {u.media.map((m: any, i: number) =>
                        m.type === 'video' ? (
                          <video key={i} src={m.url} controls style={{ width: '100%', borderRadius: 10, maxHeight: 220, background: '#000' }} />
                        ) : (
                          <a key={i} href={m.url} target="_blank" rel="noreferrer">
                            <img src={m.url} alt="Job progress" style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 10 }} />
                          </a>
                        ),
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
