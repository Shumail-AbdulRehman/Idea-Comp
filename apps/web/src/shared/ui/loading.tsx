import type { CSSProperties, ReactNode } from 'react'
import './loading.css'

/** The page shapes a loading placeholder can take. Each mirrors the real screen's layout. */
export type LoadingLayout = 'desk' | 'scorecard' | 'list' | 'board' | 'brief' | 'control' | 'results' | 'roster'

/** One grey placeholder block. Sizes are layout only; colours come from loading.css tokens. */
function Bone({ w = '100%', h = 14, r, className }: { w?: string | number; h?: number; r?: number; className?: string }) {
  const style: CSSProperties = { width: w, height: h, ...(r !== undefined ? { borderRadius: r } : {}) }
  return <span className={'pr-bone' + (className ? ' ' + className : '')} style={style} />
}

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={'pr-loading-card' + (className ? ' ' + className : '')}>{children}</div>
}

function Rows({ count, children }: { count: number; children: (index: number) => ReactNode }) {
  return <>{Array.from({ length: count }, (_, index) => <div key={index} className="pr-loading-row">{children(index)}</div>)}</>
}

function PageHead({ action = true }: { action?: boolean }) {
  return <div className="pr-loading-head">
    <div className="pr-loading-stack"><Bone w={220} h={34} r={8} /><Bone w={320} h={14} /></div>
    {action && <Bone w={180} h={40} r={10} />}
  </div>
}

const widths = ['62%', '48%', '71%', '55%', '66%', '44%', '58%', '69%']

const layouts: Record<LoadingLayout, () => ReactNode> = {
  desk: () => <>
    <div className="pr-loading-stage">
      <div className="pr-loading-stack"><Bone w={180} h={13} className="pr-bone-dark" /><Bone w={300} h={46} r={8} className="pr-bone-dark" /><Bone w={260} h={15} className="pr-bone-dark" /></div>
      <div className="pr-loading-stack pr-loading-stage-actions"><Bone w={190} h={48} r={10} className="pr-bone-dark" /><Bone w={190} h={40} r={10} className="pr-bone-dark" /></div>
    </div>
    <div className="pr-loading-strip">{Array.from({ length: 14 }, (_, i) => <Bone key={i} w={i === 8 ? 150 : 42} h={50} r={10} />)}</div>
    <div className="pr-loading-split">
      <Card><Bone w={150} h={20} /><Rows count={3}>{i => <><Bone w={30} h={30} r={6} /><div className="pr-loading-stack pr-grow"><Bone w={widths[i]} /><Bone w="40%" h={12} /></div></>}</Rows></Card>
      <Card><Bone w={180} h={20} /><Rows count={4}>{i => <><div className="pr-loading-stack pr-grow"><Bone w={widths[i + 2]} /><Bone w="30%" h={12} /></div><Bone w={60} h={18} /></>}</Rows></Card>
    </div>
  </>,
  scorecard: () => <div className="pr-loading-scorecard">
    <div className="pr-loading-stack pr-loading-side">
      <Bone w={70} h={14} /><Bone w={200} h={34} r={8} /><Bone w="80%" h={14} />
      <Bone w={120} h={56} r={8} /><Bone w={150} h={14} />
      <div className="pr-loading-cells">{Array.from({ length: 10 }, (_, i) => <Bone key={i} h={36} r={8} />)}</div>
      <Bone h={48} r={10} />
    </div>
    <Card className="pr-loading-flush">
      <div className="pr-loading-card-head"><Bone w={190} h={20} /><Bone w={260} h={14} /></div>
      <Rows count={5}>{i => <><Bone w={14} h={14} /><div className="pr-loading-stack pr-grow"><Bone w={widths[i]} h={16} /><Bone w="52%" h={12} /></div><div className="pr-loading-targets">{Array.from({ length: 5 }, (_, j) => <Bone key={j} w={48} h={48} r={10} />)}</div></>}</Rows>
    </Card>
  </div>,
  list: () => <>
    <PageHead action={false} />
    <div className="pr-loading-toolbar"><Bone w={260} h={40} r={999} /><Bone w={280} h={40} r={10} /></div>
    <Card className="pr-loading-flush"><Rows count={8}>{i => <><Bone w={32} h={30} r={6} /><div className="pr-loading-stack pr-grow"><Bone w={widths[i]} h={16} /><Bone w="38%" h={12} /></div><Bone w={78} h={24} r={999} /><Bone w={70} h={36} r={10} /></>}</Rows></Card>
  </>,
  board: () => <>
    <PageHead />
    <div className="pr-loading-toolbar"><Bone w={280} h={40} r={999} /><Bone w={280} h={40} r={10} /></div>
    <Card className="pr-loading-flush"><Rows count={8}>{i => <><Bone w={26} h={28} r={6} /><div className="pr-loading-stack pr-loading-name"><Bone w={widths[i]} h={16} /><Bone w="50%" h={12} /></div><Bone className="pr-grow pr-loading-bar" h={10} r={999} /><Bone w={54} h={30} r={6} /></>}</Rows></Card>
  </>,
  brief: () => <>
    <div className="pr-loading-head">
      <div className="pr-loading-stack"><Bone w={70} h={14} /><Bone w={280} h={42} r={8} /><Bone w={240} h={15} /></div>
      <Bone w={190} h={48} r={10} />
    </div>
    <div className="pr-loading-brief">
      <div className="pr-loading-stack pr-loading-index">{[140, 160, 150, 90].map((w, i) => <Bone key={i} w={w} h={14} />)}</div>
      <div className="pr-loading-stack pr-loading-prose">
        {[0, 1].map(section => <div key={section} className="pr-loading-stack"><Bone w={230} h={24} r={6} />{[0, 1, 2].map(i => <div key={i} className="pr-loading-stack"><Bone w={130} h={12} /><Bone w="96%" /><Bone w={widths[i + section]} /></div>)}</div>)}
      </div>
      <Card><Bone w={70} h={20} /><Rows count={3}>{i => <div className="pr-loading-stack pr-grow"><Bone w={widths[i + 3]} h={15} /><Bone w="60%" h={12} /><Bone w="72%" h={12} /></div>}</Rows></Card>
    </div>
  </>,
  control: () => <>
    <div className="pr-loading-stage pr-loading-console">
      <div className="pr-loading-stack"><Bone w={180} h={13} className="pr-bone-dark" /><Bone w={280} h={46} r={8} className="pr-bone-dark" /><Bone w={240} h={15} className="pr-bone-dark" /></div>
      <div className="pr-loading-stack"><Bone w={80} h={13} className="pr-bone-dark" /><Bone w={160} h={26} r={6} className="pr-bone-dark" /><Bone h={48} r={10} className="pr-bone-dark" /></div>
    </div>
    <div className="pr-loading-split pr-loading-split-wide">
      <Card><Bone w={90} h={20} /><Rows count={3}>{() => <><div className="pr-loading-stack"><Bone w={150} h={15} /><Bone w={50} h={12} /></div><Bone className="pr-grow" h={6} r={999} /><Bone w={44} h={16} /><Bone w={84} h={22} r={999} /></>}</Rows></Card>
      <Card><Bone w={130} h={20} /><Bone w="90%" /><Bone w="70%" /><Bone h={48} r={10} /></Card>
    </div>
    <Card className="pr-loading-flush"><div className="pr-loading-card-head"><Bone w={140} h={20} /><Bone w={190} h={36} r={999} /></div><Rows count={6}>{i => <><Bone w={30} h={26} r={6} /><Bone w={widths[i]} className="pr-loading-name" h={15} /><span className="pr-grow" />{[0, 1, 2].map(j => <Bone key={j} w={24} h={24} r={6} />)}<Bone w={30} h={15} /></>}</Rows></Card>
  </>,
  results: () => <>
    <PageHead />
    <div className="pr-loading-podium">{[0, 1, 2].map(i => <Card key={i} className={i === 0 ? 'pr-loading-first' : undefined}><Bone w={40} h={13} className={i === 0 ? 'pr-bone-dark' : undefined} /><Bone w="70%" h={28} r={6} className={i === 0 ? 'pr-bone-dark' : undefined} /><Bone w="55%" h={13} className={i === 0 ? 'pr-bone-dark' : undefined} /><Bone w={130} h={40} r={8} className={i === 0 ? 'pr-bone-dark' : undefined} /></Card>)}</div>
    <Card className="pr-loading-flush"><div className="pr-loading-card-head"><Bone w={150} h={20} /><Bone w={200} h={14} /></div><Rows count={7}>{i => <><Bone w={28} h={28} r={999} /><div className="pr-loading-stack pr-loading-name"><Bone w={widths[i]} h={15} /><Bone w="35%" h={12} /></div><span className="pr-grow" />{[0, 1, 2].map(j => <Bone key={j} w={28} h={15} />)}<Bone w={36} h={16} /></>}</Rows></Card>
  </>,
  roster: () => <>
    <PageHead />
    <div className="pr-loading-toolbar"><Bone w={300} h={40} r={10} /></div>
    <Card className="pr-loading-flush"><Rows count={8}>{i => <><Bone w={30} h={26} r={6} /><div className="pr-loading-stack pr-grow"><Bone w={widths[i]} h={16} /><Bone w="44%" h={12} /></div><Bone w={120} h={14} className="pr-loading-wide-only" /><Bone w={80} h={14} className="pr-loading-wide-only" /><Bone w={64} h={34} r={10} /></>}</Rows></Card>
  </>,
}

function ShellBar() {
  return <div className="pr-loading-bar-shell" aria-hidden="true">
    <Bone w={120} h={24} r={6} />
    <Bone w={90} h={28} r={6} className="pr-loading-wide-only" />
    <div className="pr-loading-tabs">{[64, 70, 104].map((w, i) => <Bone key={i} w={w} h={36} r={999} />)}</div>
    <Bone w={110} h={24} r={999} />
    <Bone w={120} h={30} r={6} />
  </div>
}

/**
 * A page-shaped placeholder shown while a screen's data loads. Screen readers hear the label;
 * the shapes are hidden from them. With `withShell`, it also draws the top bar (used before a session is known).
 */
export function LoadingPage({ label, layout, withShell = false }: { label: string; layout: LoadingLayout; withShell?: boolean }) {
  const body = <div className="pr-loading" role="status" aria-live="polite" aria-busy="true">
    <span className="pr-loading-label">{label}</span>
    <div className="pr-loading-shapes" aria-hidden="true">{layouts[layout]()}</div>
  </div>
  if (!withShell) return body
  return <div className="pr-loading-page"><ShellBar /><main className="pr-main pr-shell-main">{body}</main></div>
}
