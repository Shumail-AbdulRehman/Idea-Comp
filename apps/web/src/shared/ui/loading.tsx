import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import './loading.css'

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

function PageHead({ actions = 1 }: { actions?: number }) {
  return <div className="pr-loading-head">
    <div className="pr-loading-stack"><Bone w={220} h={32} r={8} /><Bone w={340} h={14} /></div>
    <div className="pr-loading-head-actions">
      {Array.from({ length: actions }, (_, index) => <Bone key={index} w={index ? 130 : 120} h={40} r={10} className="pr-loading-action" />)}
    </div>
  </div>
}

function Stage({ control = false }: { control?: boolean }) {
  return <div className="pr-loading-stage">
    <div className="pr-loading-stack">
      <Bone w="65%" h={52} r={8} /><Bone w="46%" h={16} />
    </div>
    <div className="pr-loading-stage-actions pr-loading-stack">
      {control && <><Bone w={80} h={12} /><Bone w={180} h={24} /></>}
      <Bone h={48} r={10} /><Bone w={190} h={40} r={10} />
    </div>
  </div>
}

function RunOfShow() {
  return <Card>
    <div className="pr-loading-toolbar"><Bone w={120} h={18} /><Bone w={200} h={13} /></div>
    <div className="pr-loading-strip">{Array.from({ length: 14 }, (_, index) => <Bone key={index} r={8} />)}</div>
    <Bone w={300} h={12} />
  </Card>
}

const widths = ['62%', '48%', '71%', '55%', '66%', '44%', '58%', '69%', '52%', '60%']

function TeamName({ index }: { index: number }) {
  return <div className="pr-loading-stack pr-grow"><Bone w={widths[index]} h={16} /><Bone w="45%" h={12} /></div>
}

const pages = {
  events: () => <>
    <PageHead />
    <div className="pr-loading-current">
      <div className="pr-loading-stack pr-grow">
        <Bone w={125} h={24} r={999} /><Bone w={260} h={44} r={8} /><Bone w={220} />
        <div className="pr-loading-metrics">
          {Array.from({ length: 4 }, (_, index) => <div className="pr-loading-stack" key={index}><Bone w={50} h={11} /><Bone w={60} h={24} /></div>)}
        </div>
      </div>
      <Bone w={210} h={48} r={10} />
    </div>
    <Card className="pr-loading-flush"><Rows count={4}>{i => <>
      <TeamName index={i} /><Bone w={78} h={24} r={999} /><Bone w={100} />
    </>}</Rows></Card>
  </>,
  setup: () => <>
    <PageHead actions={0} />
    <div className="pr-loading-split pr-loading-split-wide">
      <Card className="pr-loading-flush"><Rows count={5}>{i => <>
        <Bone w={34} h={30} /><TeamName index={i} /><Bone w={122} h={40} r={10} />
      </>}</Rows></Card>
      <Card>
        <Bone w={90} h={12} /><Bone w={94} h={44} r={8} />
        <div className="pr-loading-cells">{Array.from({ length: 5 }, (_, index) => <Bone key={index} h={8} />)}</div>
        <Rows count={4}>{() => <><Bone w={110} /><span className="pr-grow" /><Bone w={90} /></>}</Rows>
      </Card>
    </div>
  </>,
  desk: () => <>
    <Stage />
    <Bone h={56} r={12} />
    <RunOfShow />
    <div className="pr-loading-split">
      <Card><Bone w={150} h={20} /><Rows count={3}>{i => <><Bone w={30} h={30} r={6} /><div className="pr-loading-stack pr-grow"><Bone w={widths[i]} /><Bone w="40%" h={12} /></div></>}</Rows></Card>
      <Card><Bone w={180} h={20} /><Rows count={4}>{i => <><div className="pr-loading-stack pr-grow"><Bone w={widths[i + 2]} /><Bone w="30%" h={12} /></div><Bone w={60} h={18} /></>}</Rows></Card>
    </div>
  </>,
  score: () => <div className="pr-loading-scorecard">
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
  jteams: () => <>
    <PageHead actions={0} />
    <div className="pr-loading-toolbar"><Bone w={260} h={40} r={999} /><Bone w={280} h={40} r={10} /></div>
    <Card className="pr-loading-flush"><Rows count={8}>{i => <><Bone w={32} h={30} r={6} /><div className="pr-loading-stack pr-grow"><Bone w={widths[i]} h={16} /><Bone w="38%" h={12} /></div><Bone w={78} h={24} r={999} /><Bone w={70} h={36} r={10} /></>}</Rows></Card>
  </>,
  board: () => <>
    <PageHead actions={0} />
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
    <Stage control />
    <RunOfShow />
    <div className="pr-loading-split pr-loading-split-wide">
      <Card><Bone w={90} h={20} /><Rows count={3}>{() => <><div className="pr-loading-stack"><Bone w={150} h={15} /><Bone w={50} h={12} /></div><Bone className="pr-grow" h={6} r={999} /><Bone w={44} h={16} /><Bone w={84} h={22} r={999} /></>}</Rows></Card>
      <Card><Bone w={130} h={20} /><Bone w="90%" /><Bone w="70%" /><Bone h={48} r={10} /></Card>
    </div>
    <Card className="pr-loading-flush"><div className="pr-loading-card-head"><Bone w={140} h={20} /><Bone w={190} h={36} r={999} /></div><Rows count={6}>{i => <><Bone w={30} h={26} r={6} /><Bone w={widths[i]} className="pr-loading-name" h={15} /><span className="pr-grow" />{[0, 1, 2].map(j => <Bone key={j} w={24} h={24} r={6} />)}<Bone w={30} h={15} /></>}</Rows></Card>
  </>,
  results: () => <>
    <PageHead actions={2} />
    <div className="pr-loading-podium">{[0, 1, 2].map(i => <Card key={i} className={i === 0 ? 'pr-loading-first' : undefined}><Bone w={40} h={13} className={i === 0 ? 'pr-bone-dark' : undefined} /><Bone w="70%" h={28} r={6} className={i === 0 ? 'pr-bone-dark' : undefined} /><Bone w="55%" h={13} className={i === 0 ? 'pr-bone-dark' : undefined} /><Bone w={130} h={40} r={8} className={i === 0 ? 'pr-bone-dark' : undefined} /></Card>)}</div>
    <Card className="pr-loading-flush"><div className="pr-loading-card-head"><Bone w={150} h={20} /><Bone w={200} h={14} /></div><Rows count={7}>{i => <><Bone w={28} h={28} r={999} /><div className="pr-loading-stack pr-loading-name"><Bone w={widths[i]} h={15} /><Bone w="35%" h={12} /></div><span className="pr-grow" />{[0, 1, 2].map(j => <Bone key={j} w={28} h={15} />)}<Bone w={36} h={16} /></>}</Rows></Card>
  </>,
  teams: () => <>
    <PageHead actions={2} />
    <div className="pr-loading-toolbar"><Bone w={250} h={40} r={12} /><Bone w={280} h={40} r={10} /></div>
    <Card className="pr-loading-flush"><Rows count={8}>{i => <><Bone w={30} h={26} r={6} /><div className="pr-loading-stack pr-grow"><Bone w={widths[i]} h={16} /><Bone w="44%" h={12} /></div><Bone w={120} h={14} className="pr-loading-wide-only" /><Bone w={80} h={14} className="pr-loading-wide-only" /><Bone w={64} h={34} r={10} /></>}</Rows></Card>
  </>,
  judges: () => <>
    <PageHead />
    <Card className="pr-loading-flush"><Rows count={8}>{i => <>
      <Bone w={30} h={30} r={8} /><TeamName index={i} /><Bone w={150} h={32} r={8} />
      <Bone w={120} h={8} r={999} className="pr-loading-wide-only" /><Bone w={44} h={40} r={8} />
    </>}</Rows></Card>
  </>,
  criteria: () => <>
    <PageHead actions={0} />
    <Card className="pr-loading-flush"><Rows count={10}>{i => <>
      <Bone w={30} h={22} /><TeamName index={i} />
      <div className="pr-loading-cells pr-loading-wide-only">{Array.from({ length: 5 }, (_, j) => <Bone key={j} w={20} h={20} />)}</div>
      <Bone w={90} h={40} r={10} />
    </>}</Rows></Card>
  </>,
} satisfies Record<string, () => ReactNode>

export type PageSkeletonKey = keyof typeof pages

export function PageSkeleton({ page, label }: { page: PageSkeletonKey; label: string }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 200)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return <div className="pr-loading" data-page={page} role="status" aria-live="polite" aria-busy="true">
    <span className="pr-loading-label">{label}</span>
    <div className="pr-loading-shapes" aria-hidden="true">{pages[page]()}</div>
  </div>
}

const legacyPages: Record<LoadingLayout, PageSkeletonKey> = {
  desk: 'desk',
  scorecard: 'score',
  list: 'jteams',
  board: 'board',
  brief: 'brief',
  control: 'control',
  results: 'results',
  roster: 'teams',
}

/** Adapts callers that have not yet moved to PageSkeleton. */
export function LoadingPage({ label, layout, withShell = false }: { label: string; layout: LoadingLayout; withShell?: boolean }) {
  const skeleton = <PageSkeleton key={layout} page={legacyPages[layout]} label={label} />
  return withShell ? <main className="pr-main pr-shell-main">{skeleton}</main> : skeleton
}
