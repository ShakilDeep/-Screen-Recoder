/**
 * Export queue view (PROC-005/006). Renders the real job list from the export
 * store with a live progress bar parsed from FFmpeg, a status label, a cancel
 * action for queued/running jobs, and a clear-finished action. Errors surface
 * the FFmpeg message so failures are never silent.
 */
import { useExportStore } from '../../store/exportStore.js';
import { baseNameOf } from '../../features/tools/toolsUtil.js';
import { TERMINAL_STATUSES } from '../../../../shared/constants/processing.js';

function QueueRow({ job, onCancel }) {
  const active = !TERMINAL_STATUSES.includes(job.status);
  return (
    <li className="queue__row">
      <div className="queue__info">
        <span className="queue__name">{baseNameOf(job.destinationPath)}</span>
        <span className={`queue__status queue__status--${job.status}`}>{job.status}</span>
      </div>
      <div className="queue__bar"><span style={{ width: `${Math.round(job.progress)}%` }} /></div>
      {job.errorMessage && <p className="queue__err">{job.errorMessage}</p>}
      {active && <button className="btn btn--ghost" onClick={() => onCancel(job.id)}>Cancel</button>}
    </li>
  );
}

export default function ExportQueue() {
  const { jobs, cancel, clear } = useExportStore();
  if (!jobs.length) return null;
  const hasFinished = jobs.some((job) => TERMINAL_STATUSES.includes(job.status));
  return (
    <div className="queue">
      <div className="queue__head">
        <h3>Export queue</h3>
        {hasFinished && <button className="btn btn--ghost" onClick={clear}>Clear finished</button>}
      </div>
      <ul className="queue__list">
        {jobs.map((job) => (
          <QueueRow key={job.id} job={job} onCancel={cancel} />
        ))}
      </ul>
    </div>
  );
}
