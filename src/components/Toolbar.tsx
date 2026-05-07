type SyncStatus = 'idle' | 'syncing' | 'saved' | 'error'

type ToolbarProps = {
  onNewNote: () => void
  syncStatus: SyncStatus
}

function syncLabel(status: SyncStatus): string {
  switch (status) {
    case 'syncing':
      return 'Saving to mock API…'
    case 'saved':
      return 'Saved'
    case 'error':
      return 'Save failed'
    default:
      return ''
  }
}

export function Toolbar({ onNewNote, syncStatus }: ToolbarProps) {
  const hint = syncLabel(syncStatus)
  return (
    <header className="toolbar">
      <div className="toolbar__brand">
        <span className="toolbar__logo" aria-hidden>
          📌
        </span>
        <h1 className="toolbar__title">Sticky Notes</h1>
      </div>
      <div className="toolbar__actions">
        {hint ? (
          <span className={`toolbar__sync toolbar__sync--${syncStatus}`} role="status">
            {hint}
          </span>
        ) : null}
        <button type="button" className="toolbar__button" onClick={onNewNote}>
          + New note
        </button>
      </div>
    </header>
  )
}
