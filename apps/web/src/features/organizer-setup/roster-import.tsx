import { useId, useState } from 'react'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'
import type { CsvReview, Update } from './setup'

export function RosterImport({ preview, update }: { preview(csv: string): Promise<CsvReview>; update: Update }) {
  const previewHintId = useId()
  const [open, setOpen] = useState(false)
  const [csv, setCsv] = useState('')
  const [review, setReview] = useState<{ csv: string; result: CsvReview }>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const current = review?.csv === csv ? review.result : undefined
  async function run(mode: 'preview' | 'import') {
    setBusy(true)
    setError('')
    try {
      if (mode === 'preview') setReview({ csv, result: await preview(csv) })
      else {
        await update('/csv/import', 'POST', { csv })
        setCsv('')
        setReview(undefined)
        setOpen(false)
      }
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not process the CSV. Try again.') }
    finally { setBusy(false) }
  }
  async function loadFile(file?: File) {
    if (!file || busy) return
    if (file.size > 150_000) {
      setError('Choose a CSV file smaller than 150 KB.')
      return
    }
    try {
      setCsv(await file.text())
      setError('')
    } catch {
      setError('Could not read the file. Choose it again or paste its contents.')
    }
  }

  return <>
    <Button type="button" size="large" variant="secondary" onClick={() => setOpen(true)}>Import CSV</Button>
    {open && <Dialog title="Import team roster from CSV" pending={busy} onClose={() => setOpen(false)}>
    <div className="pr-roster-dialog-fields">
      <p>Use columns <code>name</code>, <code>project</code> and <code>pitchOrder</code>. Optional columns are <code>track</code>, <code>description</code>, <code>teamLead</code>, <code>organization</code> and <code>members</code>.</p>
      <p>Use a CSV-quoted JSON array with <code>name</code>, <code>sap</code> and <code>email</code> for each member.</p>
      <label className="pr-field pr-roster-drop" onDragOver={event => event.preventDefault()} onDrop={event => {
        event.preventDefault()
        void loadFile(event.dataTransfer.files[0])
      }}>Drop a CSV here or choose a CSV file
        <input type="file" accept=".csv,text/csv" disabled={busy} onChange={event => void loadFile(event.target.files?.[0])} />
      </label>
    <label className="pr-field">CSV content<textarea value={csv} onChange={event => setCsv(event.target.value)} rows={5} maxLength={150000} disabled={busy} /></label>
    <div className="pr-csv-preview-action">
      <Button variant="secondary" disabled={!csv.trim() || busy} aria-describedby={!csv.trim() ? previewHintId : undefined}
        onClick={() => void run('preview')}>{busy ? 'Processing CSV…' : 'Preview roster'}</Button>
      {!csv.trim() && <p id={previewHintId}>Choose a CSV file or paste its contents to preview the roster.</p>}
    </div>
    {error && <p role="alert" className="pr-error">{error}</p>}
    {current && <div className="pr-csv-preview">
      {current.errors.length ? <ul className="pr-error" role="alert">{current.errors.map(({ row, message }, index) => <li key={index}>Row {row || 'check'}: {message}</li>)}</ul> : <>
        <h3>{current.rows.length} valid teams. Importing replaces the current setup roster.</h3>
        <ul>{current.rows.map(team => <li key={team.pitchOrder}>{team.pitchOrder}. {team.name} · {team.project}{team.registration && ' · ' + team.registration.track}</li>)}</ul>
        <Button disabled={busy} onClick={() => void run('import')}>Replace roster</Button>
      </>}
    </div>}
    </div>
    </Dialog>}
  </>
}
