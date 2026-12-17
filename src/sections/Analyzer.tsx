import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CoverflowJobs } from '../components/CoverflowJobs';
import { useCursorLabel } from '../components/LabelCursor';
import { SAMPLE_JOBS, SAMPLE_RESUME, type SampleJob } from '../data/samples';
import { fileToText } from '../lib/fileText';

const STORE = 'resume-radar:v1';

interface Props {
  onAnalyze: (resume: string, jd: string, jobTitle?: string) => void;
}

export function Analyzer({ onAnalyze }: Props) {
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(STORE) ?? '{}') as { resume?: string; jd?: string; jobId?: string };
    } catch {
      return {};
    }
  })();
  const [resume, setResume] = useState(saved.resume ?? '');
  const [jd, setJd] = useState(saved.jd ?? '');
  const [jobId, setJobId] = useState<string | undefined>(saved.jobId);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const cursor = useCursorLabel();

  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(STORE, JSON.stringify({ resume, jd, jobId })), 300);
    return () => clearTimeout(t);
  }, [resume, jd, jobId]);

  const load = async (file: File) => {
    setError(null);
    setBusy(true);
    try {
      const text = await fileToText(file);
      if (text.trim().length < 40) throw new Error('We could not read much text from that file. If it is a scanned PDF, paste the text instead.');
      setResume(text);
      setFileName(file.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file.');
    } finally {
      setBusy(false);
    }
  };

  const pickJob = (job: SampleJob) => {
    setJd(job.text);
    setJobId(job.id);
  };

  const ready = resume.trim().length > 30 && jd.trim().length > 30;
  const jobTitle = SAMPLE_JOBS.find((j) => j.id === jobId && j.text === jd)?.title ?? jd.split('\n')[0]?.slice(0, 80);

  return (
    <section className="analyzer" id="analyze">
      <div className="section-head">
        <span className="eyebrow">01 · Scan</span>
        <h2>
          Drop a resume. Paste a job.
          <br />
          <em>Get the gap.</em>
        </h2>
      </div>

      <div className="panes">
        <div
          className={`pane pane-resume${dragging ? ' is-drag' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) load(f);
          }}
        >
          <div className="pane-bar">
            <span className="pane-title">
              <b>A</b> Your resume
            </span>
            <div className="pane-actions">
              <button type="button" className="ghost" onClick={() => input.current?.click()} {...cursor('upload')}>
                {busy ? 'Reading…' : 'Upload PDF / DOCX'}
              </button>
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  setResume(SAMPLE_RESUME);
                  setFileName('sample-resume.txt');
                }}
                {...cursor('try it')}
              >
                Sample
              </button>
            </div>
            <input
              ref={input}
              type="file"
              accept=".pdf,.docx,.txt,.md,text/plain,application/pdf"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) load(f);
                e.target.value = '';
              }}
            />
          </div>
          <textarea
            value={resume}
            onChange={(e) => {
              setResume(e.target.value);
              setFileName(null);
            }}
            placeholder="Paste your resume text here, or drop a PDF / DOCX anywhere on this card."
            spellCheck={false}
            aria-label="Resume text"
          />
          <div className="pane-foot">
            <span>{fileName ? `📄 ${fileName}` : 'Stays on your device'}</span>
            <span>{resume.trim() ? `${resume.trim().split(/\s+/).length} words` : ''}</span>
          </div>
          <AnimatePresence>
            {error && (
              <motion.p className="pane-error" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="pane pane-jd">
          <div className="pane-bar">
            <span className="pane-title">
              <b>B</b> Job description
            </span>
            {jd && (
              <div className="pane-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setJd('');
                    setJobId(undefined);
                  }}
                >
                  Clear
                </button>
              </div>
            )}
          </div>
          <textarea
            value={jd}
            onChange={(e) => {
              setJd(e.target.value);
              setJobId(undefined);
            }}
            placeholder="Paste the full job post: title, responsibilities and requirements. Or pick a sample below."
            spellCheck={false}
            aria-label="Job description text"
          />
          <div className="pane-foot">
            <span>Tip: include the “Requirements” and “Nice to have” parts</span>
            <span>{jd.trim() ? `${jd.trim().split(/\s+/).length} words` : ''}</span>
          </div>
        </div>
      </div>

      <div className="samples">
        <p className="samples-label">No job post handy? Spin through a few:</p>
        <CoverflowJobs jobs={SAMPLE_JOBS} selectedId={jobId} onPick={pickJob} />
      </div>

      <div className="scan-row">
        <button
          type="button"
          className="scan-btn"
          disabled={!ready}
          onClick={() => onAnalyze(resume, jd, jobTitle)}
          {...cursor(ready ? 'scan' : 'add both first')}
        >
          <span className="scan-pulse" aria-hidden />
          Run the scan
        </button>
        <span className="scan-hint">{ready ? 'Takes about 10 ms. Nothing is uploaded.' : 'Add your resume (A) and a job description (B) to start.'}</span>
      </div>
    </section>
  );
}
