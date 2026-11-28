import { COURSE_STEPS } from '@/lib/course';
import { CERT_COURSE, CERT_SUBTITLE, certDate, certNameSize, type Certificate as Cert } from '@/lib/course-certificate';
import './certificate.css';

/** Concentric guilloché rosette behind the seal: drawn, not an image, so it stays sharp at any size. */
function Rosette() {
  const curves = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const x = 200 + Math.cos(a) * 92, y = 200 + Math.sin(a) * 92;
    return <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r="96" />;
  });
  return <svg className="cert-rosette" viewBox="0 0 400 400" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth=".6">{curves}</g>
    <circle cx="200" cy="200" r="196" fill="none" stroke="currentColor" strokeWidth=".8" />
  </svg>;
}

function Seal({ steps }: { steps: number }) {
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2, major = i % 4 === 0, r2 = major ? 82 : 76;
    return <line key={i} x1={(100 + Math.cos(a) * 68).toFixed(2)} y1={(100 + Math.sin(a) * 68).toFixed(2)} x2={(100 + Math.cos(a) * r2).toFixed(2)} y2={(100 + Math.sin(a) * r2).toFixed(2)} className={major ? 'cert-tick is-major' : 'cert-tick'} />;
  });
  return <div className="cert-seal" aria-hidden="true">
    <svg viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="96" className="cert-seal-outer" />
      <circle cx="100" cy="100" r="88" className="cert-seal-line" />
      <circle cx="100" cy="100" r="60" className="cert-seal-line" />
      <g className="cert-ticks">{ticks}</g>
    </svg>
    <span className="cert-seal-core"><strong>{steps}/{steps}</strong><small>steps</small></span>
  </div>;
}

/**
 * The certificate as the site shows it. Same layout as the shared image (certificate-image.tsx),
 * at the same 40:21 ratio, so what the learner sees is what they download and share.
 */
export function CertificateCard({ cert, sample = false, fresh = false, refCode }: { cert: Cert; sample?: boolean; fresh?: boolean; refCode?: string }) {
  const steps = COURSE_STEPS.length;
  return <figure className={`cert ${sample ? 'is-sample' : ''} ${fresh ? 'is-new' : ''}`} aria-label={`Certificate of completion for ${cert.name}`}>
    <div className="cert-frame" aria-hidden="true"><i /><i /><i /><i /></div>
    <Rosette />
    <header className="cert-top">
      <span className="cert-mark">GimmeThe<b>Sauce</b></span>
      <span className="cert-kind">Certificate of completion{refCode ? <small>{refCode}</small> : null}</span>
    </header>
    <div className="cert-body">
      <p className="cert-lead">This certifies that</p>
      <p className="cert-name" style={{ fontSize: `${(certNameSize(cert.name || 'Your name') / 12).toFixed(2)}cqw` }}>{cert.name || 'Your name'}</p>
      <p className="cert-text">has completed {CERT_COURSE}, {CERT_SUBTITLE.toLowerCase()}: {steps} steps and {cert.chapters} chapters, each one passed with its quiz.</p>
      <ol className="cert-steps">{COURSE_STEPS.map((s, i) => <li key={s.id} style={{ '--i': i } as React.CSSProperties}><span>{i + 1}</span>{s.short}</li>)}</ol>
    </div>
    <Seal steps={steps} />
    <footer className="cert-foot">
      <div><small>Completed</small><span>{certDate(cert.date)}</span></div>
      <div><small>Quiz average</small><span>{cert.score}%</span></div>
      <div className="cert-sign"><span className="cert-signature">David Attias</span><small>David Attias · Founder, GimmeTheSauce</small></div>
    </footer>
    {sample && <span className="cert-sample-tag">Sample</span>}
  </figure>;
}
