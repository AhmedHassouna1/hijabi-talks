import React, { useState } from 'react'
import {
  Palette,
  Layers,
  Sparkles,
  Mail,
  Lock,
  Search,
  Bell,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  Calendar,
  Sliders,
  ExternalLink,
} from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { Textarea } from '../../components/common/Textarea'
import { Switch } from '../../components/common/Switch'
import { Modal } from '../../components/common/Modal'
import { Alert } from '../../components/common/Alert'
import { useToast } from '../../components/common/Toast'
import { DataTable } from '../../components/common/DataTable'
import { Tabs } from '../../components/common/Tabs'
import { Badge } from '../../components/common/Badge'
import { Avatar } from '../../components/common/Avatar'
import { SkeletonCard } from '../../components/common/Skeleton'
import { FadeIn } from '../../components/motion/FadeIn'
import { useLanguage } from '../../context/LanguageContext'

interface SampleEvent {
  id: number
  title: string
  date: string
  location: string
  capacity: string
  status: 'published' | 'draft' | 'completed'
}

export const DesignSystemView: React.FC = () => {
  const { language } = useLanguage()
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('forms')

  // Form controls state
  const [inputValue, setInputValue] = useState('')
  const [selectValue, setSelectValue] = useState('vip')
  const [textareaValue, setTextareaValue] = useState('')
  const [switchActive, setSwitchActive] = useState(true)

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Table state & mode
  const [tableMode, setTableMode] = useState<'normal' | 'loading' | 'empty'>('normal')
  const [currentPage, setCurrentPage] = useState(1)

  const sampleEvents: SampleEvent[] = [
    {
      id: 1,
      title: 'مؤتمر المرأة المسلمة في ريادة الأعمال',
      date: '2026-12-15',
      location: 'الرياض - قاعة الملك فيصل',
      capacity: '450 / 500',
      status: 'published',
    },
    {
      id: 2,
      title: 'ملتقى القيادات الشابة وتحديات المستقبل',
      date: '2027-01-20',
      location: 'جدة - مركز المؤتمرات الدولي',
      capacity: '280 / 300',
      status: 'published',
    },
    {
      id: 3,
      title: 'ورشة عمل: بناء الهوية المؤسسية الناجحة',
      date: '2027-02-10',
      location: 'الدمام - فندق شيراتون',
      capacity: '50 / 50',
      status: 'completed',
    },
    {
      id: 4,
      title: 'حوار مفتوح: نحو مسار وظيفي واعد',
      date: '2027-03-05',
      location: 'عبر الإنترنت (Zoom)',
      capacity: '120 / 200',
      status: 'draft',
    },
  ]

  const tableColumns = [
    {
      key: 'title',
      header: 'عنوان الفعالية',
      render: (item: SampleEvent) => (
        <div className="font-semibold text-slate-900 flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-rose-700 shrink-0" />
          <span>{item.title}</span>
        </div>
      ),
    },
    { key: 'date', header: 'الموعد' },
    { key: 'location', header: 'الموقع' },
    {
      key: 'capacity',
      header: 'الحجوزات / السعة',
      render: (item: SampleEvent) => (
        <span className="font-mono font-medium text-slate-700">{item.capacity}</span>
      ),
    },
    {
      key: 'status',
      header: 'الحالة',
      render: (item: SampleEvent) => {
        const variants: Record<SampleEvent['status'], 'success' | 'warning' | 'neutral'> = {
          published: 'success',
          draft: 'warning',
          completed: 'neutral',
        }
        const labels: Record<SampleEvent['status'], string> = {
          published: 'منشورة',
          draft: 'مسودة',
          completed: 'مكتملة',
        }
        return <Badge variant={variants[item.status]} dot>{labels[item.status]}</Badge>
      },
    },
  ]

  const showcaseTabs = [
    { id: 'forms', label: 'عناصر الإدخال (Forms)', icon: <Sliders className="w-4 h-4" /> },
    { id: 'feedback', label: 'التنبيهات والنوافذ (Feedback)', icon: <Bell className="w-4 h-4" /> },
    { id: 'table', label: 'الجداول والتحميل (DataTable)', icon: <Layers className="w-4 h-4" /> },
    { id: 'tokens', label: 'الألوان والخطوط (Tokens)', icon: <Palette className="w-4 h-4" /> },
  ]

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-rose-950 via-slate-900 to-rose-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-200 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>المرحلة الثالثة: نظام التصميم والواجهات</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            مكتبة المكونات الموحدة (Living Design System)
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            استعراض حي لكافة مكونات النظام، النوافذ، الجداول، وأنماط التفاعل مع التحقق من الحالات الأربع (Loading, Empty, Error, Success) ودعم كامل للغتين (RTL / LTR).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="neutral" className="bg-white/10 text-white border-white/20 text-xs py-1.5 px-3">
            React 19 + TypeScript + Framer Motion
          </Badge>
        </div>
      </div>

      {/* Tabs navigation */}
      <Tabs tabs={showcaseTabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* Tab 1: Form Controls */}
      {activeTab === 'forms' && (
        <FadeIn className="space-y-6">
          <Card
            title="حقول الإدخال القياسية (Form Controls)"
            subtitle="تدعم التصميم الهادئ، الأيقونات، والتحقق الصارم"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="حقل نصي عادي (Text Input)"
                placeholder="اكتب هنا..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                hint="نص إرشادي أسفل الحقل"
                leftIcon={<Search className="w-4 h-4" />}
              />

              <Input
                label="حقل مع تنبيه خطأ (Validation Error)"
                placeholder="البريد الإلكتروني"
                defaultValue="invalid-email"
                error="صيغة البريد الإلكتروني غير صحيحة"
                leftIcon={<Mail className="w-4 h-4" />}
              />

              <Input
                label="حقل كلمة مرور (Password)"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
              />

              <Select
                label="قائمة اختيار منسدلة (Select Dropdown)"
                options={[
                  { value: 'regular', label: 'تذكرة عادية - 100 ر.س' },
                  { value: 'vip', label: 'تذكرة كبار الشخصيات (VIP) - 300 ر.س' },
                  { value: 'speaker', label: 'مقعد متحدث ومحاور' },
                ]}
                value={selectValue}
                onChange={(e) => setSelectValue(e.target.value)}
                hint="اختر فئة التذكرة المطلوبة"
              />

              <div className="md:col-span-2">
                <Textarea
                  label="حقل نصوص متعدد الأسطر (Textarea)"
                  placeholder="اكتب نبذة أو وصف مختصر هنا..."
                  value={textareaValue}
                  onChange={(e) => setTextareaValue(e.target.value)}
                  hint="يدعم التوسيع التلقائي والحدود الناعمة"
                  rows={3}
                />
              </div>

              <div className="md:col-span-2 p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <h5 className="font-semibold text-xs text-slate-800">مفتاح التبديل (Switch Toggle)</h5>
                  <p className="text-[11px] text-slate-400">تفعيل أو إيقاف استلام الإشعارات الفورية</p>
                </div>
                <Switch
                  checked={switchActive}
                  onChange={setSwitchActive}
                  label={switchActive ? 'مفعّل' : 'معطّل'}
                />
              </div>
            </div>
          </Card>
        </FadeIn>
      )}

      {/* Tab 2: Feedback & Overlays */}
      {activeTab === 'feedback' && (
        <FadeIn className="space-y-6">
          {/* Toasts Section */}
          <Card
            title="نظام الإشعارات المنبثقة (Toast Notification System)"
            subtitle="اضغط لتجربة ظهور الإشعارات الناعمة في زاوية الشاشة"
          >
            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() => toast.success('تم حفظ التغييرات بنجاح في قاعدة البيانات!', 'عملية ناجحة')}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
                className="bg-emerald-700 hover:bg-emerald-800"
              >
                إطلاق إشعار نجاح (Success Toast)
              </Button>

              <Button
                variant="danger"
                onClick={() => toast.error('تعذر معالجة الطلب، يرجى المحاولة لاحقاً', 'تنبيه خطأ')}
                leftIcon={<AlertCircle className="w-4 h-4" />}
              >
                إطلاق إشعار خطأ (Error Toast)
              </Button>

              <Button
                variant="secondary"
                onClick={() => toast.warning('شارفت التذاكر المتاحة على النفاد!', 'تنبيه')}
                leftIcon={<AlertTriangle className="w-4 h-4" />}
                className="bg-amber-600 hover:bg-amber-700"
              >
                إطلاق إشعار تحذير (Warning Toast)
              </Button>

              <Button
                variant="outline"
                onClick={() => toast.info('تم تحديث إعدادات النظام تلقائياً', 'معلومات')}
                leftIcon={<Info className="w-4 h-4" />}
              >
                إطلاق إشعار معلومات (Info Toast)
              </Button>
            </div>
          </Card>

          {/* Modal Demo */}
          <Card
            title="النوافذ المنبثقة (Interactive Modal Dialog)"
            subtitle="نافذة متجاوبة مع خلفية ضبابية وخاصية الإغلاق بالـ ESC"
          >
            <div className="space-y-3">
              <Button
                variant="primary"
                onClick={() => setIsModalOpen(true)}
                leftIcon={<ExternalLink className="w-4 h-4" />}
              >
                فتح النافذة المنبثقة (Open Modal)
              </Button>

              <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="تأكيد حجز التذكرة الإلكترونية"
                subtitle="فعالية: مؤتمر المرأة المسلمة في ريادة الأعمال"
                footer={
                  <>
                    <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                      إلغاء
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setIsModalOpen(false)
                        toast.success('تم تأكيد الحجز بنجاح!')
                      }}
                    >
                      تأكيد الحجز الآن
                    </Button>
                  </>
                }
              >
                <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                  <p>
                    أنت على وشك تأكيد حجز تذكرة واحدة في الفعالية القادمة. سيتم توليد رمز QR إلكتروني فريد وإرساله إلى بريدك المسجل فوراً.
                  </p>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">الفئة:</span>
                      <strong className="text-slate-800">VIP Ticket</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">السعر الإجمالي:</span>
                      <strong className="text-rose-700 font-mono">300.00 ر.س</strong>
                    </div>
                  </div>
                </div>
              </Modal>
            </div>
          </Card>

          {/* Inline Alerts */}
          <Card title="التنبيهات المضمنة (Inline Alerts)" subtitle="4 أنماط لونية للتغذية البصرية">
            <div className="space-y-3">
              <Alert variant="success" title="تم اكتمال الإجراء">
                تم استلام الدفعة المالية وإصدار التذكرة بنجاح.
              </Alert>
              <Alert variant="info" title="تحديثات الفعالية">
                سيبدأ البث المباشر للفقرة الافتتاحية في تمام الساعة 10:00 صباحاً.
              </Alert>
              <Alert variant="warning" title="تنبيه المقاعد">
                تبقى أقل من 10 مقاعد فقط في فئة كبار الشخصيات.
              </Alert>
              <Alert variant="error" title="فشل التحقق">
                رمز الاستجابة السريعة (QR) تم استخدامه سابقاً ولا يمكن الدخول به مجدداً.
              </Alert>
            </div>
          </Card>
        </FadeIn>
      )}

      {/* Tab 3: DataTable & Skeletons */}
      {activeTab === 'table' && (
        <FadeIn className="space-y-6">
          <Card
            title="جدول البيانات المتجاوب (DataTable)"
            subtitle="يدعم التحميل الهيكلي (Skeleton)، الحالة الفارغة، والفرز"
            headerAction={
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100">
                <button
                  onClick={() => setTableMode('normal')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    tableMode === 'normal' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'
                  }`}
                >
                  بيانات حقيقية
                </button>
                <button
                  onClick={() => setTableMode('loading')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    tableMode === 'loading' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'
                  }`}
                >
                  حالة التحميل (Skeleton)
                </button>
                <button
                  onClick={() => setTableMode('empty')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    tableMode === 'empty' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'
                  }`}
                >
                  حالة فارغة (Empty)
                </button>
              </div>
            }
          >
            <DataTable<SampleEvent>
              data={tableMode === 'empty' ? [] : sampleEvents}
              columns={tableColumns}
              isLoading={tableMode === 'loading'}
              emptyMessage="لم يتم العثور على أي فعاليات"
              emptySubtitle="يمكنك إنشاء أول فعالية بالضغط على زر الإضافة أدناه."
              emptyAction={<Button size="sm" variant="primary">إضافة فعالية جديدة</Button>}
              currentPage={currentPage}
              totalPages={3}
              onPageChange={setCurrentPage}
            />
          </Card>

          {/* Skeleton Loaders Preview */}
          <div className="space-y-3">
            <h4 className="font-bold text-sm text-slate-800">مؤشرات التحميل الهيكلية (Skeleton Previews)</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </div>
        </FadeIn>
      )}

      {/* Tab 4: Tokens & Motion */}
      {activeTab === 'tokens' && (
        <FadeIn className="space-y-6">
          {/* Color Tokens */}
          <Card title="رموز الألوان المعتمدة (Design Tokens Palette)">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold">
              <div className="p-4 rounded-2xl bg-rose-700 text-white shadow-sm space-y-1">
                <div>Rose 700 (Primary)</div>
                <div className="font-mono text-[10px] opacity-80">#be123c</div>
              </div>
              <div className="p-4 rounded-2xl bg-rose-950 text-white shadow-sm space-y-1">
                <div>Rose 950 (Deep Plum)</div>
                <div className="font-mono text-[10px] opacity-80">#4c0519</div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-600 text-white shadow-sm space-y-1">
                <div>Amber 600 (Secondary)</div>
                <div className="font-mono text-[10px] opacity-80">#d97706</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900 text-white shadow-sm space-y-1">
                <div>Slate 900 (Neutral Dark)</div>
                <div className="font-mono text-[10px] opacity-80">#0f172a</div>
              </div>
            </div>
          </Card>

          {/* Typography */}
          <Card title="الخطوط وهرمية النصوص (Typography Hierarchy)">
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-400 block mb-1">Display Title (Cairo / Plus Jakarta)</span>
                <h1 className="text-3xl font-extrabold text-slate-900">
                  {language === 'ar' ? 'منصة Hijabi Talks لإدارة الفعاليات' : 'Hijabi Talks Event Platform'}
                </h1>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-400 block mb-1">Body Text (Medium)</span>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {language === 'ar'
                    ? 'نهتم بأدق التفاصيل لتقديم تجربة بصرية راقية ومريحة للعين، ترتكز على سهولة الاستخدام وتجاوب فائق وسرعة تحميل متناهية.'
                    : 'We focus on fine details to deliver an elegant, comfortable visual experience with high responsiveness and top-tier performance.'}
                </p>
              </div>
            </div>
          </Card>

          {/* Avatars */}
          <Card title="الصور الرمزية (Avatars & Status)">
            <div className="flex items-center gap-4">
              <Avatar name="Sarah Ahmad" size="lg" status="online" />
              <Avatar name="Noura Mohammad" size="md" status="busy" />
              <Avatar name="Fatima Ali" size="sm" status="offline" />
            </div>
          </Card>
        </FadeIn>
      )}
    </div>
  )
}
