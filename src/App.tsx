import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, PointerEvent as ReactPointerEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  Bot,
  Box,
  Brush,
  Check,
  ChevronDown,
  Copy,
  Crop,
  Download,
  Eye,
  EyeOff,
  FileImage,
  FileText,
  Filter,
  Grid3X3,
  History,
  ImagePlus,
  Languages,
  Layers,
  LayoutTemplate,
  Lock,
  Maximize2,
  Menu,
  MessageSquare,
  Monitor,
  MoreHorizontal,
  Move,
  Palette,
  PanelRight,
  Play,
  RefreshCw,
  RotateCw,
  Ruler,
  Save,
  Scissors,
  Search,
  Settings,
  Shapes,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Star,
  Tag,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

type PanelId = 'templates' | 'uploads' | 'elements' | 'ai' | 'brand' | 'commerce'
type InspectorTab = 'properties' | 'layers' | 'export'
type Device = 'desktop' | 'mobile'
type ElementKind = 'text' | 'image' | 'shape' | 'badge' | 'metric'
type ElementAlign = 'left' | 'center' | 'right'

type DetailElement = {
  id: string
  kind: ElementKind
  label: string
  x: number
  y: number
  w: number
  h: number
  z: number
  text?: string
  caption?: string
  src?: string
  background?: string
  color?: string
  radius?: number
  opacity?: number
  rotation?: number
  fontSize?: number
  fontWeight?: number
  align?: ElementAlign
  hidden?: boolean
  locked?: boolean
}

type DetailSection = {
  id: string
  name: string
  type: string
  height: number
  background: string
  accent: string
  locked?: boolean
  elements: DetailElement[]
}

type UploadedAsset = {
  id: string
  name: string
  tag: string
  status: string
  src: string
}

type DragState = {
  sectionId: string
  elementId: string
  startClientX: number
  startClientY: number
  startX: number
  startY: number
  rect: DOMRect
}

const sampleProduct =
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=80'
const sampleLifestyle =
  'https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=1200&q=80'

const panelItems: Array<{
  id: PanelId
  label: string
  icon: LucideIcon
}> = [
  { id: 'templates', label: '템플릿', icon: LayoutTemplate },
  { id: 'uploads', label: '업로드', icon: Upload },
  { id: 'elements', label: '요소', icon: Shapes },
  { id: 'ai', label: 'AI', icon: Sparkles },
  { id: 'brand', label: '브랜드', icon: Palette },
  { id: 'commerce', label: '커머스', icon: ShoppingBag },
]

const templateCards = [
  {
    name: '스킨케어 런칭',
    meta: 'Hero · USP · 성분 · 리뷰',
    color: '#0f766e',
  },
  {
    name: '식품 신선도',
    meta: '산지 · 보관법 · 비교표',
    color: '#d97706',
  },
  {
    name: '가전 스펙형',
    meta: '기능 · 성능 · 설치 안내',
    color: '#2563eb',
  },
]

const sectionPresets = [
  '메인비주얼',
  '문제제기',
  '핵심장점',
  '비교표',
  '성분/스펙',
  '사용방법',
  '리뷰',
  'FAQ',
]

const brandColors = ['#0f766e', '#f97316', '#172033', '#ef4444', '#2563eb']
const brandFonts = ['Pretendard', 'Noto Sans KR', 'SUIT', 'Spoqa Han Sans']
const commercePlatforms = ['자사몰', '스마트스토어', '쿠팡', '카페24', '오픈마켓']

function isCompactViewport() {
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
}

const initialUploads: UploadedAsset[] = [
  {
    id: 'asset-main',
    name: 'main-product.jpg',
    tag: '대표',
    status: '배경 제거 준비',
    src: sampleProduct,
  },
  {
    id: 'asset-lifestyle',
    name: 'lifestyle-cut.jpg',
    tag: '연출',
    status: '화질 개선 완료',
    src: sampleLifestyle,
  },
]

const initialSections: DetailSection[] = [
  {
    id: 'hero',
    name: '01 메인 비주얼',
    type: 'Hero',
    height: 760,
    background: 'linear-gradient(145deg, #f8fafc 0%, #e0f2f1 45%, #fff7ed 100%)',
    accent: '#0f766e',
    elements: [
      {
        id: 'hero-eyebrow',
        kind: 'badge',
        label: '신제품 배지',
        x: 7,
        y: 8,
        w: 24,
        h: 7,
        z: 4,
        text: 'NEW ARRIVAL',
        background: '#172033',
        color: '#ffffff',
        radius: 999,
        fontSize: 14,
        align: 'center',
      },
      {
        id: 'hero-title',
        kind: 'text',
        label: '메인 카피',
        x: 7,
        y: 18,
        w: 46,
        h: 25,
        z: 5,
        text: '피부 컨디션을\n하루 종일 맑게',
        color: '#172033',
        fontSize: 52,
        fontWeight: 800,
        align: 'left',
      },
      {
        id: 'hero-copy',
        kind: 'text',
        label: '보조 설명',
        x: 7,
        y: 46,
        w: 42,
        h: 12,
        z: 5,
        text: '수분 장벽과 광채 밸런스를 동시에 설계한 데일리 크림',
        color: '#475569',
        fontSize: 19,
        fontWeight: 500,
        align: 'left',
      },
      {
        id: 'hero-product',
        kind: 'image',
        label: '상품 이미지',
        x: 53,
        y: 10,
        w: 37,
        h: 72,
        z: 3,
        src: sampleProduct,
        radius: 36,
        opacity: 100,
      },
      {
        id: 'hero-shape',
        kind: 'shape',
        label: '강조 배경',
        x: 58,
        y: 18,
        w: 32,
        h: 53,
        z: 1,
        background: 'rgba(15, 118, 110, 0.18)',
        radius: 48,
        rotation: -7,
      },
      {
        id: 'hero-metric',
        kind: 'metric',
        label: '만족도',
        x: 7,
        y: 67,
        w: 26,
        h: 17,
        z: 5,
        text: '98%',
        caption: '사용감 만족도',
        color: '#0f766e',
        background: 'rgba(255,255,255,0.72)',
        radius: 18,
        fontSize: 40,
      },
    ],
  },
  {
    id: 'benefit',
    name: '02 핵심 장점',
    type: 'Benefit',
    height: 650,
    background: '#ffffff',
    accent: '#f97316',
    elements: [
      {
        id: 'benefit-title',
        kind: 'text',
        label: '섹션 타이틀',
        x: 8,
        y: 10,
        w: 62,
        h: 15,
        z: 5,
        text: '상세페이지에서 바로 설득되는\n3가지 구매 포인트',
        color: '#172033',
        fontSize: 38,
        fontWeight: 800,
        align: 'left',
      },
      {
        id: 'benefit-card-1',
        kind: 'shape',
        label: '포인트 박스 1',
        x: 8,
        y: 34,
        w: 26,
        h: 38,
        z: 2,
        background: '#ecfeff',
        radius: 24,
      },
      {
        id: 'benefit-card-2',
        kind: 'shape',
        label: '포인트 박스 2',
        x: 37,
        y: 34,
        w: 26,
        h: 38,
        z: 2,
        background: '#fff7ed',
        radius: 24,
      },
      {
        id: 'benefit-card-3',
        kind: 'shape',
        label: '포인트 박스 3',
        x: 66,
        y: 34,
        w: 26,
        h: 38,
        z: 2,
        background: '#eff6ff',
        radius: 24,
      },
      {
        id: 'benefit-text-1',
        kind: 'text',
        label: '포인트 1',
        x: 11,
        y: 40,
        w: 20,
        h: 22,
        z: 3,
        text: '1\n수분 장벽\n24시간 유지',
        color: '#0f766e',
        fontSize: 26,
        fontWeight: 800,
        align: 'left',
      },
      {
        id: 'benefit-text-2',
        kind: 'text',
        label: '포인트 2',
        x: 40,
        y: 40,
        w: 20,
        h: 22,
        z: 3,
        text: '2\n번들거림 없는\n가벼운 흡수',
        color: '#c2410c',
        fontSize: 26,
        fontWeight: 800,
        align: 'left',
      },
      {
        id: 'benefit-text-3',
        kind: 'text',
        label: '포인트 3',
        x: 69,
        y: 40,
        w: 20,
        h: 22,
        z: 3,
        text: '3\n민감 피부도\n편안한 포뮬러',
        color: '#1d4ed8',
        fontSize: 26,
        fontWeight: 800,
        align: 'left',
      },
    ],
  },
  {
    id: 'spec',
    name: '03 성분과 사용법',
    type: 'Spec',
    height: 700,
    background: 'linear-gradient(180deg, #172033 0%, #243247 100%)',
    accent: '#facc15',
    elements: [
      {
        id: 'spec-image',
        kind: 'image',
        label: '텍스처 이미지',
        x: 7,
        y: 14,
        w: 38,
        h: 68,
        z: 2,
        src: sampleLifestyle,
        radius: 30,
      },
      {
        id: 'spec-title',
        kind: 'text',
        label: '성분 타이틀',
        x: 52,
        y: 14,
        w: 39,
        h: 16,
        z: 3,
        text: '성분은 깨끗하게,\n효과는 선명하게',
        color: '#ffffff',
        fontSize: 37,
        fontWeight: 800,
      },
      {
        id: 'spec-copy',
        kind: 'text',
        label: '성분 설명',
        x: 52,
        y: 36,
        w: 37,
        h: 28,
        z: 3,
        text: '판테놀 · 세라마이드 · 식물성 스쿠알란을 균형 있게 배합했습니다.\n\n아침에는 얇게, 밤에는 한 겹 더 레이어링하세요.',
        color: '#cbd5e1',
        fontSize: 21,
        fontWeight: 500,
      },
      {
        id: 'spec-badge',
        kind: 'badge',
        label: '인증 배지',
        x: 52,
        y: 70,
        w: 31,
        h: 8,
        z: 3,
        text: 'DERMA TESTED',
        background: '#facc15',
        color: '#172033',
        radius: 999,
        fontSize: 15,
        align: 'center',
      },
    ],
  },
]

const formatNames = ['PNG', 'JPG', 'WebP', 'PDF', 'HTML']
const aiTools = [
  { icon: Bot, label: '20컷 AI 상세페이지', tag: '기획+디자인' },
  { icon: Scissors, label: '배경제거', tag: '단일/일괄' },
  { icon: Wand2, label: 'AI 지우개', tag: '로고·잡티 제거' },
  { icon: RefreshCw, label: '배경 교체', tag: '스튜디오 컷' },
  { icon: Maximize2, label: '화질 개선', tag: '고해상도' },
  { icon: Languages, label: '자동 번역', tag: 'EN/JP/CN' },
]

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

function classNames(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ')
}

function IconButton({
  icon: Icon,
  label,
  active,
  onClick,
  disabled,
}: {
  icon: LucideIcon
  label: string
  active?: boolean
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={classNames(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border text-slate-600 transition',
        active
          ? 'border-slate-900 bg-slate-900 text-white'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
        disabled && 'cursor-not-allowed opacity-40',
      )}
    >
      <Icon size={17} strokeWidth={2.1} />
    </button>
  )
}

function PrimaryButton({
  icon: Icon,
  children,
  onClick,
  compactOnMobile,
}: {
  icon?: LucideIcon
  children: string
  onClick?: () => void
  compactOnMobile?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-slate-900 px-3 text-sm font-semibold text-white transition hover:bg-slate-800"
    >
      {Icon ? <Icon size={16} /> : null}
      <span className={compactOnMobile ? 'hidden sm:inline' : undefined}>
        {children}
      </span>
    </button>
  )
}

function SecondaryButton({
  icon: Icon,
  children,
  onClick,
  active,
  compactOnMobile,
}: {
  icon?: LucideIcon
  children: string
  onClick?: () => void
  active?: boolean
  compactOnMobile?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={classNames(
        'inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md border px-3 text-sm font-semibold transition',
        active
          ? 'border-slate-900 bg-slate-900 text-white'
          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50',
      )}
    >
      {Icon ? <Icon size={16} /> : null}
      <span className={compactOnMobile ? 'hidden sm:inline' : undefined}>
        {children}
      </span>
    </button>
  )
}

function PanelBlock({
  title,
  action,
  children,
}: {
  title: string
  action?: string
  children: React.ReactNode
}) {
  return (
    <section className="border-b border-slate-200 px-4 py-4 last:border-b-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font800 font-bold text-slate-950">{title}</h2>
        {action ? (
          <button
            type="button"
            className="text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            {action}
          </button>
        ) : null}
      </div>
      {children}
    </section>
  )
}

function FieldLabel({ children }: { children: string }) {
  return <label className="text-xs font-semibold text-slate-500">{children}</label>
}

function NumberField({
  label,
  value,
  min = 0,
  max = 100,
  onChange,
}: {
  label: string
  value: number
  min?: number
  max?: number
  onChange: (value: number) => void
}) {
  return (
    <label className="grid gap-1">
      <span className="text-[11px] font-semibold text-slate-500">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        value={Math.round(value)}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-9 rounded-md border border-slate-200 bg-white px-2 text-sm font-semibold text-slate-800 outline-none focus:border-teal-600"
      />
    </label>
  )
}

function addElementDefaults(kind: ElementKind, z: number): DetailElement {
  if (kind === 'image') {
    return {
      id: uid('image'),
      kind,
      label: '새 이미지',
      x: 22,
      y: 24,
      w: 46,
      h: 34,
      z,
      src: sampleProduct,
      radius: 20,
      opacity: 100,
    }
  }

  if (kind === 'shape') {
    return {
      id: uid('shape'),
      kind,
      label: '새 도형',
      x: 20,
      y: 28,
      w: 34,
      h: 23,
      z,
      background: 'rgba(15, 118, 110, 0.16)',
      radius: 22,
      opacity: 100,
    }
  }

  if (kind === 'badge') {
    return {
      id: uid('badge'),
      kind,
      label: '새 배지',
      x: 12,
      y: 14,
      w: 27,
      h: 8,
      z,
      text: 'BEST SELLER',
      background: '#172033',
      color: '#ffffff',
      radius: 999,
      fontSize: 14,
      align: 'center',
    }
  }

  if (kind === 'metric') {
    return {
      id: uid('metric'),
      kind,
      label: '새 수치',
      x: 13,
      y: 55,
      w: 25,
      h: 15,
      z,
      text: '4.9',
      caption: '구매자 평점',
      color: '#0f766e',
      background: '#ffffff',
      radius: 18,
      fontSize: 34,
    }
  }

  return {
    id: uid('text'),
    kind,
    label: '새 텍스트',
    x: 12,
    y: 18,
    w: 44,
    h: 16,
    z,
    text: '상세페이지 카피를 입력하세요',
    color: '#172033',
    fontSize: 30,
    fontWeight: 800,
    align: 'left',
  }
}

function buildSectionFromPreset(name: string, index: number): DetailSection {
  const accent = brandColors[index % brandColors.length]

  return {
    id: uid('section'),
    name: `${String(index + 1).padStart(2, '0')} ${name}`,
    type: name,
    height: name === '비교표' || name === 'FAQ' ? 620 : 700,
    background:
      index % 2 === 0
        ? 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)'
        : '#ffffff',
    accent,
    elements: [
      {
        id: uid('title'),
        kind: 'text',
        label: `${name} 타이틀`,
        x: 8,
        y: 10,
        w: 58,
        h: 15,
        z: 3,
        text: `${name} 섹션`,
        color: '#172033',
        fontSize: 38,
        fontWeight: 800,
      },
      {
        id: uid('copy'),
        kind: 'text',
        label: `${name} 설명`,
        x: 8,
        y: 29,
        w: 46,
        h: 12,
        z: 3,
        text: '상품의 핵심 정보를 고객 언어로 정리합니다.',
        color: '#64748b',
        fontSize: 20,
        fontWeight: 500,
      },
      {
        id: uid('visual'),
        kind: 'shape',
        label: `${name} 비주얼`,
        x: 58,
        y: 20,
        w: 32,
        h: 48,
        z: 1,
        background: `${accent}22`,
        radius: 30,
      },
    ],
  }
}

function App() {
  const [sections, setSections] = useState<DetailSection[]>(initialSections)
  const [selectedSectionId, setSelectedSectionId] = useState(initialSections[0].id)
  const [selectedElementId, setSelectedElementId] = useState(
    initialSections[0].elements[1].id,
  )
  const [activePanel, setActivePanel] = useState<PanelId>('templates')
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('properties')
  const [device, setDevice] = useState<Device>(() =>
    isCompactViewport() ? 'mobile' : 'desktop',
  )
  const [zoom, setZoom] = useState(() => (isCompactViewport() ? 88 : 68))
  const [uploads, setUploads] = useState(initialUploads)
  const [toast, setToast] = useState('초안 자동 저장됨')
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false)
  const dragRef = useRef<DragState | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const selectedSection = useMemo(
    () => sections.find((section) => section.id === selectedSectionId) ?? sections[0],
    [sections, selectedSectionId],
  )

  const selectedElement = useMemo(
    () =>
      selectedSection?.elements.find((element) => element.id === selectedElementId) ??
      null,
    [selectedElementId, selectedSection],
  )

  const canvasWidth = device === 'mobile' ? 390 : 860
  const totalCanvasHeight = sections.reduce((sum, section) => sum + section.height, 0)
  const scaledWidth = (canvasWidth * zoom) / 100
  const scaledHeight = (totalCanvasHeight * zoom) / 100

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const drag = dragRef.current
      if (!drag) return

      const dx = ((event.clientX - drag.startClientX) / drag.rect.width) * 100
      const dy = ((event.clientY - drag.startClientY) / drag.rect.height) * 100

      updateElement(drag.sectionId, drag.elementId, {
        x: clamp(drag.startX + dx, 0, 94),
        y: clamp(drag.startY + dy, 0, 94),
      })
    }

    const handlePointerUp = () => {
      dragRef.current = null
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [])

  function updateSection(sectionId: string, patch: Partial<DetailSection>) {
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId ? { ...section, ...patch } : section,
      ),
    )
  }

  function updateElement(
    sectionId: string,
    elementId: string,
    patch: Partial<DetailElement>,
  ) {
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              elements: section.elements.map((element) =>
                element.id === elementId ? { ...element, ...patch } : element,
              ),
            }
          : section,
      ),
    )
  }

  function selectSection(sectionId: string) {
    const section = sections.find((item) => item.id === sectionId)
    setSelectedSectionId(sectionId)
    setSelectedElementId(section?.elements[0]?.id ?? '')
    setInspectorTab('properties')
  }

  function selectElement(sectionId: string, elementId: string) {
    setSelectedSectionId(sectionId)
    setSelectedElementId(elementId)
    setInspectorTab('properties')
  }

  function handleElementPointerDown(
    event: ReactPointerEvent<HTMLDivElement>,
    sectionId: string,
    element: DetailElement,
  ) {
    if (element.locked) return

    event.stopPropagation()
    const sectionNode = event.currentTarget.closest('[data-section-id]')
    if (!sectionNode) return

    selectElement(sectionId, element.id)
    dragRef.current = {
      sectionId,
      elementId: element.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: element.x,
      startY: element.y,
      rect: sectionNode.getBoundingClientRect(),
    }
  }

  function addElement(kind: ElementKind) {
    if (!selectedSection) return

    const z = Math.max(0, ...selectedSection.elements.map((element) => element.z)) + 1
    const element = addElementDefaults(kind, z)

    setSections((current) =>
      current.map((section) =>
        section.id === selectedSection.id
          ? { ...section, elements: [...section.elements, element] }
          : section,
      ),
    )
    setSelectedElementId(element.id)
    setInspectorTab('properties')
    setToast(`${element.label} 추가됨`)
  }

  function addPresetSection(name: string) {
    const section = buildSectionFromPreset(name, sections.length)
    setSections((current) => [...current, section])
    setSelectedSectionId(section.id)
    setSelectedElementId(section.elements[0].id)
    setToast(`${name} 섹션 추가됨`)
  }

  function duplicateSection(sectionId: string) {
    const target = sections.find((section) => section.id === sectionId)
    if (!target) return

    const copy: DetailSection = {
      ...target,
      id: uid('section'),
      name: `${target.name} 복사본`,
      elements: target.elements.map((element) => ({
        ...element,
        id: uid(element.kind),
      })),
    }

    const targetIndex = sections.findIndex((section) => section.id === sectionId)
    setSections((current) => [
      ...current.slice(0, targetIndex + 1),
      copy,
      ...current.slice(targetIndex + 1),
    ])
    setSelectedSectionId(copy.id)
    setSelectedElementId(copy.elements[0]?.id ?? '')
    setToast('섹션 복제됨')
  }

  function removeSection(sectionId: string) {
    if (sections.length <= 1) return

    const nextSections = sections.filter((section) => section.id !== sectionId)
    setSections(nextSections)
    setSelectedSectionId(nextSections[0].id)
    setSelectedElementId(nextSections[0].elements[0]?.id ?? '')
    setToast('섹션 삭제됨')
  }

  function moveSection(sectionId: string, direction: -1 | 1) {
    const index = sections.findIndex((section) => section.id === sectionId)
    const nextIndex = index + direction
    if (index < 0 || nextIndex < 0 || nextIndex >= sections.length) return

    const copy = [...sections]
    const [item] = copy.splice(index, 1)
    copy.splice(nextIndex, 0, item)
    setSections(copy)
  }

  function removeElement(sectionId: string, elementId: string) {
    const section = sections.find((item) => item.id === sectionId)
    if (!section || section.elements.length <= 1) return

    const nextElements = section.elements.filter((element) => element.id !== elementId)
    setSections((current) =>
      current.map((item) =>
        item.id === sectionId ? { ...item, elements: nextElements } : item,
      ),
    )
    setSelectedElementId(nextElements[0]?.id ?? '')
    setToast('요소 삭제됨')
  }

  function duplicateElement(sectionId: string, elementId: string) {
    const section = sections.find((item) => item.id === sectionId)
    const element = section?.elements.find((item) => item.id === elementId)
    if (!section || !element) return

    const copy = {
      ...element,
      id: uid(element.kind),
      label: `${element.label} 복사본`,
      x: clamp(element.x + 4, 0, 94),
      y: clamp(element.y + 4, 0, 94),
      z: Math.max(...section.elements.map((item) => item.z)) + 1,
    }

    setSections((current) =>
      current.map((item) =>
        item.id === sectionId
          ? { ...item, elements: [...item.elements, copy] }
          : item,
      ),
    )
    setSelectedElementId(copy.id)
    setToast('요소 복제됨')
  }

  function moveElementLayer(sectionId: string, elementId: string, direction: -1 | 1) {
    const section = sections.find((item) => item.id === sectionId)
    if (!section) return

    const sorted = [...section.elements].sort((a, b) => a.z - b.z)
    const index = sorted.findIndex((item) => item.id === elementId)
    const nextIndex = index + direction
    if (index < 0 || nextIndex < 0 || nextIndex >= sorted.length) return

    const currentZ = sorted[index].z
    sorted[index].z = sorted[nextIndex].z
    sorted[nextIndex].z = currentZ

    setSections((current) =>
      current.map((item) =>
        item.id === sectionId
          ? {
              ...item,
              elements: item.elements.map((element) => {
                const updated = sorted.find((candidate) => candidate.id === element.id)
                return updated ? { ...element, z: updated.z } : element
              }),
            }
          : item,
      ),
    )
  }

  function applyTemplate(index: number) {
    const accent = templateCards[index].color
    setSections((current) =>
      current.map((section, sectionIndex) => ({
        ...section,
        accent,
        background:
          sectionIndex === 0
            ? `linear-gradient(145deg, #f8fafc 0%, ${accent}22 48%, #fff7ed 100%)`
            : section.background,
      })),
    )
    setToast(`${templateCards[index].name} 스타일 적용됨`)
  }

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    if (!files.length) return

    const nextAssets = files.map((file, index) => ({
      id: uid('asset'),
      name: file.name,
      tag: index === 0 ? '대표' : '추가',
      status: '자동 분류 완료',
      src: URL.createObjectURL(file),
    }))

    setUploads((current) => [...nextAssets, ...current])
    setToast(`${files.length}개 이미지 업로드됨`)
    event.target.value = ''
  }

  function renderPanel() {
    if (activePanel === 'templates') {
      return (
        <>
          <PanelBlock title="상세페이지 템플릿" action="전체">
            <div className="grid gap-3">
              {templateCards.map((template, index) => (
                <button
                  key={template.name}
                  type="button"
                  onClick={() => applyTemplate(index)}
                  className="group overflow-hidden rounded-lg border border-slate-200 bg-white text-left transition hover:border-slate-300 hover:shadow-sm"
                >
                  <div
                    className="h-24"
                    style={{
                      background: `linear-gradient(135deg, ${template.color} 0%, #ffffff 100%)`,
                    }}
                  >
                    <div className="flex h-full items-end justify-between p-3">
                      <span className="rounded-md bg-white/85 px-2 py-1 text-xs font-bold text-slate-900">
                        {template.name}
                      </span>
                      <Check className="opacity-0 transition group-hover:opacity-100" size={18} />
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-semibold text-slate-500">
                      {template.meta}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </PanelBlock>

          <PanelBlock title="섹션 블록">
            <div className="grid grid-cols-2 gap-2">
              {sectionPresets.map((preset) => (
                <button
                  type="button"
                  key={preset}
                  onClick={() => addPresetSection(preset)}
                  className="flex h-20 flex-col justify-between rounded-lg border border-slate-200 bg-white p-3 text-left text-sm font-bold text-slate-800 transition hover:border-teal-500"
                >
                  <Square size={16} className="text-teal-700" />
                  {preset}
                </button>
              ))}
            </div>
          </PanelBlock>
        </>
      )
    }

    if (activePanel === 'uploads') {
      return (
        <>
          <PanelBlock title="상품 이미지">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleUpload}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mb-3 flex h-28 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm font-bold text-slate-700 transition hover:border-teal-500 hover:bg-teal-50"
            >
              <ImagePlus size={22} />
              이미지 업로드
            </button>
            <div className="grid gap-3">
              {uploads.map((asset) => (
                <button
                  type="button"
                  key={asset.id}
                  onClick={() => addElement('image')}
                  className="flex gap-3 rounded-lg border border-slate-200 bg-white p-2 text-left transition hover:border-slate-300"
                >
                  <img
                    src={asset.src}
                    alt=""
                    className="h-16 w-16 rounded-md object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-slate-900">
                      {asset.name}
                    </span>
                    <span className="mt-1 inline-flex rounded-md bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600">
                      {asset.tag}
                    </span>
                    <span className="mt-1 block text-xs font-medium text-teal-700">
                      {asset.status}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </PanelBlock>

          <PanelBlock title="이미지 보정">
            <div className="grid grid-cols-2 gap-2">
              {[
                [Scissors, '배경제거'],
                [Filter, '필터'],
                [Crop, '자르기'],
                [Maximize2, '화질개선'],
              ].map(([Icon, label]) => {
                const ToolIcon = Icon as LucideIcon
                return (
                  <button
                    key={label as string}
                    type="button"
                    onClick={() => setToast(`${label} 작업 대기열에 추가됨`)}
                    className="flex h-16 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 hover:border-teal-500"
                  >
                    <ToolIcon size={18} />
                    {label as string}
                  </button>
                )
              })}
            </div>
          </PanelBlock>
        </>
      )
    }

    if (activePanel === 'elements') {
      return (
        <>
          <PanelBlock title="추가">
            <div className="grid grid-cols-2 gap-2">
              {[
                [Type, '텍스트', 'text'],
                [ImagePlus, '이미지', 'image'],
                [Shapes, '도형', 'shape'],
                [Tag, '배지', 'badge'],
                [Star, '수치', 'metric'],
              ].map(([Icon, label, kind]) => {
                const ToolIcon = Icon as LucideIcon
                return (
                  <button
                    key={label as string}
                    type="button"
                    onClick={() => addElement(kind as ElementKind)}
                    className="flex h-20 flex-col justify-between rounded-lg border border-slate-200 bg-white p-3 text-left text-sm font-bold text-slate-800 hover:border-teal-500"
                  >
                    <ToolIcon size={18} className="text-slate-500" />
                    {label as string}
                  </button>
                )
              })}
            </div>
          </PanelBlock>

          <PanelBlock title="스티커 · 아이콘">
            <div className="grid grid-cols-4 gap-2">
              {[BadgeCheck, ShieldCheck, Box, FileText, Sparkles, ShoppingBag, Star, Check].map(
                (Icon, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => addElement('badge')}
                    className="flex aspect-square items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-teal-500"
                  >
                    <Icon size={20} />
                  </button>
                ),
              )}
            </div>
          </PanelBlock>

          <PanelBlock title="정렬">
            <div className="flex gap-2">
              <IconButton icon={AlignLeft} label="왼쪽 정렬" />
              <IconButton icon={AlignCenter} label="가운데 정렬" />
              <IconButton icon={AlignRight} label="오른쪽 정렬" />
              <IconButton icon={Grid3X3} label="그리드 맞춤" />
            </div>
          </PanelBlock>
        </>
      )
    }

    if (activePanel === 'ai') {
      return (
        <>
          <PanelBlock title="AI 워크플로">
            <div className="grid gap-2">
              {aiTools.map((tool) => (
                <button
                  type="button"
                  key={tool.label}
                  onClick={() => setToast(`${tool.label} 실행 준비됨`)}
                  className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 text-left transition hover:border-teal-500"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-50 text-teal-700">
                    <tool.icon size={18} />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-slate-900">
                      {tool.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {tool.tag}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </PanelBlock>

          <PanelBlock title="카피 생성">
            <textarea
              className="h-24 w-full resize-none rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none focus:border-teal-600"
              defaultValue="제품명, 타깃, 핵심 효능, 톤앤매너"
            />
            <div className="mt-3 flex gap-2">
              <SecondaryButton icon={Bot} onClick={() => setToast('상품 카피 생성됨')}>
                생성
              </SecondaryButton>
              <SecondaryButton
                icon={RefreshCw}
                onClick={() => setToast('문구 톤 변경됨')}
              >
                톤 변경
              </SecondaryButton>
            </div>
          </PanelBlock>
        </>
      )
    }

    if (activePanel === 'brand') {
      return (
        <>
          <PanelBlock title="브랜드 컬러">
            <div className="flex flex-wrap gap-2">
              {brandColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  title={color}
                  aria-label={color}
                  onClick={() => selectedSection && updateSection(selectedSection.id, { accent: color })}
                  className="h-10 w-10 rounded-lg border border-slate-200"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </PanelBlock>

          <PanelBlock title="폰트 조합">
            <div className="grid gap-2">
              {brandFonts.map((font) => (
                <button
                  type="button"
                  key={font}
                  onClick={() => setToast(`${font} 조합 적용됨`)}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-3 text-left text-sm font-bold text-slate-900 hover:border-teal-500"
                >
                  <span>{font}</span>
                  <Type size={16} className="text-slate-400" />
                </button>
              ))}
            </div>
          </PanelBlock>

          <PanelBlock title="브랜드 자산">
            <div className="grid grid-cols-2 gap-2">
              <button className="h-20 rounded-lg border border-slate-200 bg-white text-sm font-bold text-slate-800">
                로고
              </button>
              <button className="h-20 rounded-lg border border-slate-200 bg-white text-sm font-bold text-slate-800">
                패턴
              </button>
            </div>
          </PanelBlock>
        </>
      )
    }

    return (
      <>
        <PanelBlock title="마켓 프리셋">
          <div className="flex flex-wrap gap-2">
            {commercePlatforms.map((platform) => (
              <button
                type="button"
                key={platform}
                onClick={() => setToast(`${platform} 규격 선택됨`)}
                className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-teal-500"
              >
                {platform}
              </button>
            ))}
          </div>
        </PanelBlock>

        <PanelBlock title="썸네일 세트">
          <div className="grid grid-cols-3 gap-2">
            {['대표', '추가 1', '추가 2', '상세', '연출', '옵션'].map((item) => (
              <button
                type="button"
                key={item}
                className="aspect-square rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold text-slate-700 hover:border-teal-500"
              >
                {item}
              </button>
            ))}
          </div>
        </PanelBlock>

        <PanelBlock title="상품 정보">
          <div className="grid gap-2">
            {['색상', '사이즈', '소재', '세탁법', '배송/교환'].map((item) => (
              <label key={item} className="grid gap-1">
                <span className="text-xs font-semibold text-slate-500">{item}</span>
                <input
                  className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600"
                  placeholder={`${item} 입력`}
                />
              </label>
            ))}
          </div>
        </PanelBlock>
      </>
    )
  }

  function renderElement(sectionId: string, element: DetailElement) {
    if (element.hidden) return null

    const isSelected = selectedElementId === element.id && selectedSectionId === sectionId
    const textScale = device === 'mobile' ? 0.48 : 1
    const displayFontSize = element.fontSize
      ? Math.max(element.kind === 'badge' ? 10 : 12, Math.round(element.fontSize * textScale))
      : undefined
    const style = {
      left: `${element.x}%`,
      top: `${element.y}%`,
      width: `${element.w}%`,
      height: `${element.h}%`,
      zIndex: element.z,
      opacity: (element.opacity ?? 100) / 100,
      transform: `rotate(${element.rotation ?? 0}deg)`,
      borderRadius: element.radius ?? 0,
      color: element.color,
      background: element.kind === 'image' ? undefined : element.background,
      textAlign: element.align,
    } as React.CSSProperties

    const baseClass = classNames(
      'absolute select-none overflow-hidden outline-none transition',
      element.locked ? 'cursor-not-allowed' : 'cursor-move',
      isSelected && 'ring-2 ring-teal-500 ring-offset-2 ring-offset-white',
    )

    if (element.kind === 'image') {
      return (
        <div
          key={element.id}
          role="button"
          tabIndex={0}
          className={baseClass}
          style={style}
          onPointerDown={(event) => handleElementPointerDown(event, sectionId, element)}
        >
          <img src={element.src} alt="" className="h-full w-full object-cover" />
        </div>
      )
    }

    if (element.kind === 'shape') {
      return (
        <div
          key={element.id}
          role="button"
          tabIndex={0}
          className={baseClass}
          style={style}
          onPointerDown={(event) => handleElementPointerDown(event, sectionId, element)}
        />
      )
    }

    if (element.kind === 'metric') {
      return (
        <div
          key={element.id}
          role="button"
          tabIndex={0}
          className={classNames(baseClass, 'flex flex-col justify-center p-5 shadow-sm')}
          style={style}
          onPointerDown={(event) => handleElementPointerDown(event, sectionId, element)}
        >
          <strong
            className="leading-none"
            style={{ fontSize: displayFontSize, color: element.color }}
          >
            {element.text}
          </strong>
          <span className="mt-2 text-sm font-bold text-slate-500">{element.caption}</span>
        </div>
      )
    }

    return (
      <div
        key={element.id}
        role="button"
        tabIndex={0}
        className={classNames(
          baseClass,
          'flex whitespace-pre-line',
          element.kind === 'badge' ? 'items-center justify-center px-4' : 'items-start',
        )}
        style={{
          ...style,
          fontSize: displayFontSize,
          fontWeight: element.fontWeight,
          lineHeight: element.kind === 'badge' ? 1 : 1.13,
        }}
        onPointerDown={(event) => handleElementPointerDown(event, sectionId, element)}
      >
        {element.text}
      </div>
    )
  }

  function renderProperties() {
    if (!selectedSection) return null

    if (!selectedElement) {
      return renderSectionProperties(selectedSection)
    }

    return (
      <div className="space-y-5">
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-slate-950">{selectedElement.label}</p>
              <p className="text-xs font-semibold text-slate-500">{selectedElement.kind}</p>
            </div>
            <div className="flex gap-1">
              <IconButton
                icon={selectedElement.locked ? Lock : Unlock}
                label="잠금"
                active={selectedElement.locked}
                onClick={() =>
                  updateElement(selectedSection.id, selectedElement.id, {
                    locked: !selectedElement.locked,
                  })
                }
              />
              <IconButton
                icon={selectedElement.hidden ? EyeOff : Eye}
                label="표시"
                active={selectedElement.hidden}
                onClick={() =>
                  updateElement(selectedSection.id, selectedElement.id, {
                    hidden: !selectedElement.hidden,
                  })
                }
              />
            </div>
          </div>
          <label className="grid gap-1">
            <FieldLabel>레이어 이름</FieldLabel>
            <input
              value={selectedElement.label}
              onChange={(event) =>
                updateElement(selectedSection.id, selectedElement.id, {
                  label: event.target.value,
                })
              }
              className="h-9 rounded-md border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-teal-600"
            />
          </label>
        </div>

        {selectedElement.kind === 'text' || selectedElement.kind === 'badge' ? (
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-950">텍스트</h3>
              <div className="flex gap-1">
                {[
                  [AlignLeft, 'left'],
                  [AlignCenter, 'center'],
                  [AlignRight, 'right'],
                ].map(([Icon, align]) => {
                  const AlignIcon = Icon as LucideIcon
                  return (
                    <IconButton
                      key={align as string}
                      icon={AlignIcon}
                      label={`${align as string} 정렬`}
                      active={selectedElement.align === align}
                      onClick={() =>
                        updateElement(selectedSection.id, selectedElement.id, {
                          align: align as ElementAlign,
                        })
                      }
                    />
                  )
                })}
              </div>
            </div>
            <textarea
              value={selectedElement.text ?? ''}
              onChange={(event) =>
                updateElement(selectedSection.id, selectedElement.id, {
                  text: event.target.value,
                })
              }
              className="h-24 w-full resize-none rounded-md border border-slate-200 p-3 text-sm outline-none focus:border-teal-600"
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <NumberField
                label="크기"
                value={selectedElement.fontSize ?? 16}
                min={10}
                max={80}
                onChange={(value) =>
                  updateElement(selectedSection.id, selectedElement.id, {
                    fontSize: value,
                  })
                }
              />
              <NumberField
                label="두께"
                value={selectedElement.fontWeight ?? 700}
                min={100}
                max={900}
                onChange={(value) =>
                  updateElement(selectedSection.id, selectedElement.id, {
                    fontWeight: value,
                  })
                }
              />
            </div>
          </div>
        ) : null}

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <h3 className="mb-3 text-sm font-bold text-slate-950">위치와 크기</h3>
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label="X"
              value={selectedElement.x}
              max={100}
              onChange={(value) =>
                updateElement(selectedSection.id, selectedElement.id, { x: value })
              }
            />
            <NumberField
              label="Y"
              value={selectedElement.y}
              max={100}
              onChange={(value) =>
                updateElement(selectedSection.id, selectedElement.id, { y: value })
              }
            />
            <NumberField
              label="W"
              value={selectedElement.w}
              max={100}
              onChange={(value) =>
                updateElement(selectedSection.id, selectedElement.id, { w: value })
              }
            />
            <NumberField
              label="H"
              value={selectedElement.h}
              max={100}
              onChange={(value) =>
                updateElement(selectedSection.id, selectedElement.id, { h: value })
              }
            />
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <h3 className="mb-3 text-sm font-bold text-slate-950">스타일</h3>
          <div className="grid gap-3">
            <label className="grid gap-2">
              <FieldLabel>불투명도</FieldLabel>
              <input
                type="range"
                min="10"
                max="100"
                value={selectedElement.opacity ?? 100}
                onChange={(event) =>
                  updateElement(selectedSection.id, selectedElement.id, {
                    opacity: Number(event.target.value),
                  })
                }
              />
            </label>
            <label className="grid gap-2">
              <FieldLabel>라운드</FieldLabel>
              <input
                type="range"
                min="0"
                max="64"
                value={selectedElement.radius ?? 0}
                onChange={(event) =>
                  updateElement(selectedSection.id, selectedElement.id, {
                    radius: Number(event.target.value),
                  })
                }
              />
            </label>
            <label className="grid gap-2">
              <FieldLabel>회전</FieldLabel>
              <input
                type="range"
                min="-45"
                max="45"
                value={selectedElement.rotation ?? 0}
                onChange={(event) =>
                  updateElement(selectedSection.id, selectedElement.id, {
                    rotation: Number(event.target.value),
                  })
                }
              />
            </label>
            {selectedElement.kind !== 'image' ? (
              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1">
                  <FieldLabel>색상</FieldLabel>
                  <input
                    type="color"
                    value={selectedElement.color ?? '#172033'}
                    onChange={(event) =>
                      updateElement(selectedSection.id, selectedElement.id, {
                        color: event.target.value,
                      })
                    }
                    className="h-9 w-full rounded-md border border-slate-200 bg-white p-1"
                  />
                </label>
                <label className="grid gap-1">
                  <FieldLabel>배경</FieldLabel>
                  <input
                    type="color"
                    value={
                      selectedElement.background?.startsWith('#')
                        ? selectedElement.background
                        : '#ffffff'
                    }
                    onChange={(event) =>
                      updateElement(selectedSection.id, selectedElement.id, {
                        background: event.target.value,
                      })
                    }
                    className="h-9 w-full rounded-md border border-slate-200 bg-white p-1"
                  />
                </label>
              </div>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <SecondaryButton
            icon={Copy}
            onClick={() => duplicateElement(selectedSection.id, selectedElement.id)}
          >
            복제
          </SecondaryButton>
          <SecondaryButton
            icon={Trash2}
            onClick={() => removeElement(selectedSection.id, selectedElement.id)}
          >
            삭제
          </SecondaryButton>
          <SecondaryButton
            icon={ArrowUp}
            onClick={() => moveElementLayer(selectedSection.id, selectedElement.id, 1)}
          >
            앞으로
          </SecondaryButton>
          <SecondaryButton
            icon={ArrowDown}
            onClick={() => moveElementLayer(selectedSection.id, selectedElement.id, -1)}
          >
            뒤로
          </SecondaryButton>
        </div>
      </div>
    )
  }

  function renderSectionProperties(section: DetailSection) {
    return (
      <div className="space-y-5">
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="mb-3 flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-slate-950">{section.name}</p>
              <p className="text-xs font-semibold text-slate-500">{section.type}</p>
            </div>
            <button
              type="button"
              onClick={() => updateSection(section.id, { locked: !section.locked })}
              className="rounded-md border border-slate-200 bg-white p-2 text-slate-600"
              aria-label="섹션 잠금"
            >
              {section.locked ? <Lock size={16} /> : <Unlock size={16} />}
            </button>
          </div>
          <label className="grid gap-1">
            <FieldLabel>섹션 이름</FieldLabel>
            <input
              value={section.name}
              onChange={(event) => updateSection(section.id, { name: event.target.value })}
              className="h-9 rounded-md border border-slate-200 px-3 text-sm font-semibold outline-none focus:border-teal-600"
            />
          </label>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <h3 className="mb-3 text-sm font-bold text-slate-950">영역</h3>
          <label className="grid gap-2">
            <div className="flex items-center justify-between">
              <FieldLabel>높이</FieldLabel>
              <span className="text-xs font-bold text-slate-700">{section.height}px</span>
            </div>
            <input
              type="range"
              min="420"
              max="1100"
              value={section.height}
              onChange={(event) =>
                updateSection(section.id, { height: Number(event.target.value) })
              }
            />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="grid gap-1">
              <FieldLabel>강조색</FieldLabel>
              <input
                type="color"
                value={section.accent}
                onChange={(event) => updateSection(section.id, { accent: event.target.value })}
                className="h-9 w-full rounded-md border border-slate-200 bg-white p-1"
              />
            </label>
            <label className="grid gap-1">
              <FieldLabel>배경</FieldLabel>
              <input
                type="color"
                value={section.background.startsWith('#') ? section.background : '#ffffff'}
                onChange={(event) =>
                  updateSection(section.id, { background: event.target.value })
                }
                className="h-9 w-full rounded-md border border-slate-200 bg-white p-1"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <SecondaryButton icon={ArrowUp} onClick={() => moveSection(section.id, -1)}>
            위로
          </SecondaryButton>
          <SecondaryButton icon={ArrowDown} onClick={() => moveSection(section.id, 1)}>
            아래로
          </SecondaryButton>
          <SecondaryButton icon={Copy} onClick={() => duplicateSection(section.id)}>
            복제
          </SecondaryButton>
          <SecondaryButton icon={Trash2} onClick={() => removeSection(section.id)}>
            삭제
          </SecondaryButton>
        </div>
      </div>
    )
  }

  function renderLayers() {
    return (
      <div className="space-y-3">
        {sections.map((section) => (
          <div
            key={section.id}
            className="rounded-lg border border-slate-200 bg-white p-2"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedSectionId(section.id)
                setSelectedElementId('')
              }}
              className={classNames(
                'flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm font-bold',
                selectedSectionId === section.id && !selectedElementId
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-800 hover:bg-slate-50',
              )}
            >
              <span className="truncate">{section.name}</span>
              <ChevronDown size={16} />
            </button>
            <div className="mt-1 grid gap-1">
              {[...section.elements]
                .sort((a, b) => b.z - a.z)
                .map((element) => (
                  <button
                    type="button"
                    key={element.id}
                    onClick={() => selectElement(section.id, element.id)}
                    className={classNames(
                      'flex h-9 items-center justify-between rounded-md px-2 text-left text-xs font-semibold',
                      selectedElementId === element.id
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-600 hover:bg-slate-50',
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {element.kind === 'text' || element.kind === 'badge' ? (
                        <Type size={14} />
                      ) : element.kind === 'image' ? (
                        <FileImage size={14} />
                      ) : (
                        <Square size={14} />
                      )}
                      <span className="truncate">{element.label}</span>
                    </span>
                    <span className="flex gap-1 text-slate-400">
                      {element.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                      {element.locked ? <Lock size={13} /> : null}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  function renderExport() {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <h3 className="mb-3 text-sm font-bold text-slate-950">내보내기</h3>
          <div className="grid grid-cols-3 gap-2">
            {formatNames.map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => setToast(`${format} 내보내기 준비됨`)}
                className="h-11 rounded-md border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:border-teal-500"
              >
                {format}
              </button>
            ))}
          </div>
          <div className="mt-3 grid gap-2">
            <SecondaryButton icon={Download} onClick={() => setToast('전체 이미지 묶음 생성됨')}>
              전체 다운로드
            </SecondaryButton>
            <SecondaryButton icon={Play} onClick={() => setToast('웹뷰 미리보기 열림')}>
              웹뷰 미리보기
            </SecondaryButton>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <h3 className="mb-3 text-sm font-bold text-slate-950">검사</h3>
          <div className="grid gap-2">
            {[
              '모바일 폭 390px 확인',
              '860px 상세 이미지 규격',
              '20MB 이하 이미지 분할',
              '썸네일 6종 구성',
              '텍스트 대체 정보',
              '애니메이션 정적 대체',
            ].map((item, index) => (
              <div key={item} className="flex items-center gap-2 text-sm font-semibold">
                <span
                  className={classNames(
                    'flex h-5 w-5 items-center justify-center rounded-full',
                    index < 4 ? 'bg-teal-100 text-teal-700' : 'bg-amber-100 text-amber-700',
                  )}
                >
                  {index < 4 ? <Check size={13} /> : <MoreHorizontal size={13} />}
                </span>
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <h3 className="mb-3 text-sm font-bold text-slate-950">협업</h3>
          <div className="grid gap-2">
            {[
              [MessageSquare, '댓글 4개'],
              [History, '버전 12'],
              [ShieldCheck, '브랜드 잠금 3개'],
            ].map(([Icon, label]) => {
              const ToolIcon = Icon as LucideIcon
              return (
                <button
                  key={label as string}
                  type="button"
                  className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 hover:border-slate-300"
                >
                  <ToolIcon size={16} />
                  {label as string}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-100 text-slate-900">
      <header className="z-30 flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-3 lg:px-4">
        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 lg:hidden"
          aria-label="패널 열기"
          onClick={() => setMobilePanelOpen((open) => !open)}
        >
          {mobilePanelOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white">
            <Brush size={18} />
          </div>
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm font-extrabold text-slate-950">
              DetailForge Editor
            </p>
            <p className="truncate text-xs font-semibold text-slate-500">
              skincare-launch.detail
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 lg:flex">
          <IconButton icon={Undo2} label="실행 취소" />
          <IconButton icon={RotateCw} label="다시 실행" />
          <IconButton icon={Save} label="저장" onClick={() => setToast('저장됨')} />
        </div>

        <div className="ml-auto flex min-w-0 items-center gap-2">
          <div className="hidden h-9 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 lg:flex">
            <Search size={15} className="text-slate-400" />
            <input
              className="h-full w-48 bg-transparent text-sm font-medium outline-none placeholder:text-slate-400"
              placeholder="템플릿, 이미지, 레이어"
            />
          </div>

          <div className="hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-1 sm:flex">
            <IconButton
              icon={ZoomOut}
              label="축소"
              onClick={() => setZoom((value) => clamp(value - 10, 40, 120))}
            />
            <span className="w-12 text-center text-xs font-bold text-slate-600">{zoom}%</span>
            <IconButton
              icon={ZoomIn}
              label="확대"
              onClick={() => setZoom((value) => clamp(value + 10, 40, 120))}
            />
          </div>

          <div className="flex items-center rounded-md border border-slate-200 bg-white p-1">
            <button
              type="button"
              aria-label="데스크톱"
              onClick={() => setDevice('desktop')}
              className={classNames(
                'flex h-8 w-8 items-center justify-center rounded text-slate-600',
                device === 'desktop' && 'bg-slate-900 text-white',
              )}
            >
              <Monitor size={16} />
            </button>
            <button
              type="button"
              aria-label="모바일"
              onClick={() => setDevice('mobile')}
              className={classNames(
                'flex h-8 w-8 items-center justify-center rounded text-slate-600',
                device === 'mobile' && 'bg-slate-900 text-white',
              )}
            >
              <Smartphone size={16} />
            </button>
          </div>

          <SecondaryButton
            icon={Eye}
            compactOnMobile
            onClick={() => setToast('미리보기 갱신됨')}
          >
            미리보기
          </SecondaryButton>
          <PrimaryButton
            icon={Download}
            compactOnMobile
            onClick={() => setInspectorTab('export')}
          >
            내보내기
          </PrimaryButton>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[64px_304px_minmax(420px,1fr)_360px]">
        <aside className="hidden border-r border-slate-200 bg-white lg:block">
          <nav className="flex h-full flex-col items-center gap-2 py-3">
            {panelItems.map((item) => (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => setActivePanel(item.id)}
                className={classNames(
                  'flex h-11 w-11 items-center justify-center rounded-lg transition',
                  activePanel === item.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900',
                )}
              >
                <item.icon size={20} />
              </button>
            ))}
            <div className="mt-auto flex flex-col gap-2">
              <IconButton icon={Settings} label="설정" />
              <IconButton icon={PanelRight} label="패널" />
            </div>
          </nav>
        </aside>

        <aside className="hidden min-h-0 border-r border-slate-200 bg-slate-50 lg:block">
          <div className="flex h-12 items-center justify-between border-b border-slate-200 bg-white px-4">
            <p className="text-sm font-extrabold text-slate-950">
              {panelItems.find((item) => item.id === activePanel)?.label}
            </p>
            <MoreHorizontal size={18} className="text-slate-400" />
          </div>
          <div className="editor-scrollbar h-[calc(100dvh-7rem)] overflow-y-auto">
            {renderPanel()}
          </div>
        </aside>

        <main className="editor-scrollbar min-h-0 overflow-auto bg-slate-100">
          <div className="flex min-h-full w-max gap-4 px-4 py-5">
            <aside className="hidden w-20 shrink-0 lg:block">
              <div className="sticky top-0 rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
                <p className="mb-2 px-1 text-[11px] font-extrabold uppercase text-slate-400">
                  Map
                </p>
                <div className="grid gap-2">
                  {sections.map((section) => (
                    <button
                      type="button"
                      key={section.id}
                      onClick={() => selectSection(section.id)}
                      className={classNames(
                        'relative overflow-hidden rounded-md border bg-slate-50 transition',
                        selectedSectionId === section.id
                          ? 'border-teal-600'
                          : 'border-slate-200 hover:border-slate-300',
                      )}
                      style={{ height: Math.max(54, section.height / 9) }}
                    >
                      <span
                        className="absolute inset-x-2 top-2 h-2 rounded-full"
                        style={{ background: section.accent }}
                      />
                      <span className="absolute bottom-2 left-2 right-2 h-8 rounded bg-white/80" />
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            <div className="min-w-0">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 items-center gap-1 rounded-md bg-white px-2 text-xs font-bold text-slate-600 shadow-sm">
                    <Ruler size={14} />
                    {canvasWidth}px · {totalCanvasHeight}px
                  </span>
                  <span className="hidden h-7 items-center gap-1 rounded-md bg-white px-2 text-xs font-bold text-slate-600 shadow-sm sm:inline-flex">
                    <Move size={14} />
                    {selectedElement ? selectedElement.label : selectedSection?.name}
                  </span>
                </div>
                <span className="inline-flex h-7 items-center rounded-md bg-teal-50 px-2 text-xs font-bold text-teal-800">
                  {toast}
                </span>
              </div>

              <div
                className="relative"
                style={{ width: scaledWidth, height: scaledHeight }}
              >
                <div
                  className="origin-top-left shadow-canvas"
                  style={{
                    width: canvasWidth,
                    height: totalCanvasHeight,
                    transform: `scale(${zoom / 100})`,
                  }}
                >
                  <div
                    className={classNames(
                      'canvas-grid overflow-hidden bg-white',
                      device === 'mobile' ? 'rounded-[28px] border-[10px] border-slate-900' : '',
                    )}
                  >
                    {sections.map((section) => (
                      <section
                        key={section.id}
                        data-section-id={section.id}
                        onPointerDown={() => {
                          setSelectedSectionId(section.id)
                          setSelectedElementId('')
                        }}
                        className={classNames(
                          'relative overflow-hidden border-b border-slate-200',
                          selectedSectionId === section.id &&
                            !selectedElementId &&
                            'ring-4 ring-teal-500 ring-inset',
                        )}
                        style={{
                          height: section.height,
                          background: section.background,
                        }}
                      >
                        <div
                          className="absolute right-5 top-5 z-20 rounded-md bg-white/80 px-2 py-1 text-xs font-extrabold text-slate-500 backdrop-blur"
                          style={{ color: section.accent }}
                        >
                          {section.name}
                        </div>
                        {section.elements
                          .slice()
                          .sort((a, b) => a.z - b.z)
                          .map((element) => renderElement(section.id, element))}
                      </section>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <aside className="hidden min-h-0 border-l border-slate-200 bg-slate-50 lg:block">
          <div className="grid h-12 grid-cols-3 border-b border-slate-200 bg-white p-1">
            {[
              ['properties', SlidersHorizontal, '속성'],
              ['layers', Layers, '레이어'],
              ['export', Download, '출력'],
            ].map(([tab, Icon, label]) => {
              const TabIcon = Icon as LucideIcon
              return (
                <button
                  key={tab as string}
                  type="button"
                  onClick={() => setInspectorTab(tab as InspectorTab)}
                  className={classNames(
                    'inline-flex items-center justify-center gap-1 rounded-md text-xs font-extrabold',
                    inspectorTab === tab
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900',
                  )}
                >
                  <TabIcon size={14} />
                  {label as string}
                </button>
              )
            })}
          </div>
          <div className="editor-scrollbar h-[calc(100dvh-7rem)] overflow-y-auto p-4">
            {inspectorTab === 'properties'
              ? renderProperties()
              : inspectorTab === 'layers'
                ? renderLayers()
                : renderExport()}
          </div>
        </aside>
      </div>

      <div
        className={classNames(
          'fixed inset-x-0 bottom-0 z-40 rounded-t-lg border-t border-slate-200 bg-white shadow-panel transition lg:hidden',
          mobilePanelOpen ? 'translate-y-0' : 'translate-y-[calc(100%-4rem)]',
        )}
      >
        <div className="flex h-16 items-center gap-2 overflow-x-auto px-3">
          {panelItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActivePanel(item.id)
                setMobilePanelOpen(true)
              }}
              className={classNames(
                'inline-flex h-10 shrink-0 items-center gap-2 rounded-md border px-3 text-sm font-bold',
                activePanel === item.id
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700',
              )}
            >
              <item.icon size={16} />
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setInspectorTab('properties')}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-bold text-slate-700"
          >
            <SlidersHorizontal size={16} />
            속성
          </button>
        </div>
        <div className="editor-scrollbar max-h-[58dvh] overflow-y-auto border-t border-slate-200">
          {inspectorTab === 'properties' ? renderPanel() : renderProperties()}
        </div>
      </div>
    </div>
  )
}

export default App
