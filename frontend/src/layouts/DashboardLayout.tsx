import React, { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import {
  Sparkles,
  Globe,
  LayoutDashboard,
  Calendar,
  Ticket,
  Users,
  CheckSquare,
  HeartHandshake,
  BarChart3,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  Palette,
  FileText,
  Handshake,
  Mail,
  QrCode,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import { Avatar } from '../components/common/Avatar'
import { Badge } from '../components/common/Badge'

export const DashboardLayout: React.FC = () => {
  const { language, setLanguage, t } = useLanguage()
  const { user, logout } = useAuth()
  const location = useLocation()

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar')
  }

  const role = user?.role || 'visitor'

  // Define sidebar menu sections by role
  const adminSections = [
    {
      title_ar: 'الرئيسية',
      title_en: 'Main',
      items: [
        { label_ar: 'لوحة التحكم', label_en: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { label_ar: 'نظام التصميم', label_en: 'Design System', path: '/design-system', icon: <Palette className="w-4 h-4" /> },
        { label_ar: 'التقارير والمؤشرات', label_en: 'Reports', path: '/admin/reports', icon: <BarChart3 className="w-4 h-4" /> },
      ],
    },
    {
      title_ar: 'الفعاليات والتذاكر',
      title_en: 'Events & Tickets',
      items: [
        { label_ar: 'إدارة الفعاليات', label_en: 'Events', path: '/admin/events', icon: <Calendar className="w-4 h-4" /> },
        { label_ar: 'التذاكر والمبيعات', label_en: 'Tickets', path: '/admin/tickets', icon: <Ticket className="w-4 h-4" /> },
        { label_ar: 'فحص التذاكر (QR)', label_en: 'QR Scanner', path: '/admin/scanner', icon: <QrCode className="w-4 h-4" /> },
        { label_ar: 'التبرعات العامة', label_en: 'Donations', path: '/admin/donations', icon: <HeartHandshake className="w-4 h-4" /> },
      ],
    },
    {
      title_ar: 'الفريق والتنظيم',
      title_en: 'Team & Organization',
      items: [
        { label_ar: 'إدارة فريق العمل', label_en: 'Team Members', path: '/admin/team', icon: <Users className="w-4 h-4" /> },
        { label_ar: 'متابعة المهام', label_en: 'Tasks', path: '/admin/tasks', icon: <CheckSquare className="w-4 h-4" /> },
      ],
    },
    {
      title_ar: 'المحتوى والواجهة',
      title_en: 'Content & CMS',
      items: [
        { label_ar: 'إعدادات المحتوى', label_en: 'Site Content', path: '/admin/cms/settings', icon: <FileText className="w-4 h-4" /> },
        { label_ar: 'شركاء النجاح', label_en: 'Partners', path: '/admin/cms/partners', icon: <Handshake className="w-4 h-4" /> },
        { label_ar: 'رسائل التواصل', label_en: 'Contact Messages', path: '/admin/cms/messages', icon: <Mail className="w-4 h-4" /> },
      ],
    },
  ]

  const teamSections = [
    {
      title_ar: 'مساحة العمل',
      title_en: 'Workspace',
      items: [
        { label_ar: 'لوحة التحكم', label_en: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { label_ar: 'نظام التصميم', label_en: 'Design System', path: '/design-system', icon: <Palette className="w-4 h-4" /> },
        { label_ar: 'مهامي المكلفة', label_en: 'My Tasks', path: '/team/tasks', icon: <CheckSquare className="w-4 h-4" /> },
        { label_ar: 'فحص التذاكر (QR)', label_en: 'QR Scanner', path: '/team/scanner', icon: <Ticket className="w-4 h-4" /> },
      ],
    },
  ]

  const visitorSections = [
    {
      title_ar: 'حسابي',
      title_en: 'My Account',
      items: [
        { label_ar: 'لوحة التحكم', label_en: 'Overview', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { label_ar: 'نظام التصميم', label_en: 'Design System', path: '/design-system', icon: <Palette className="w-4 h-4" /> },
        { label_ar: 'تذاكري المحجوزة', label_en: 'My Tickets', path: '/my-tickets', icon: <Ticket className="w-4 h-4" /> },
      ],
    },
  ]

  const sections =
    role === 'admin' ? adminSections : role === 'team_member' ? teamSections : visitorSections

  const isActive = (path: string) => location.pathname === path

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-6">
        {/* Brand header */}
        <div className="flex items-center justify-between px-3 py-2">
          <Link to="/" className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-700 to-rose-950 flex items-center justify-center text-white shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5 text-rose-200" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="font-bold text-base text-slate-900 block truncate">
                  {t('app.title')}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">
                  {user?.role_label[language]}
                </span>
              </div>
            )}
          </Link>

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            ) : (
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            )}
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="space-y-6">
          {sections.map((section, idx) => (
            <div key={idx} className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  {language === 'ar' ? section.title_ar : section.title_en}
                </div>
              )}
              {section.items.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileSidebarOpen(false)}
                  title={sidebarCollapsed ? (language === 'ar' ? item.label_ar : item.label_en) : undefined}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150
                    ${isActive(item.path)
                      ? 'bg-rose-50 text-rose-800 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }
                    ${sidebarCollapsed ? 'justify-center px-2' : ''}
                  `}
                >
                  <span className={`${isActive(item.path) ? 'text-rose-700' : 'text-slate-400'}`}>
                    {item.icon}
                  </span>
                  {!sidebarCollapsed && (
                    <span className="truncate">
                      {language === 'ar' ? item.label_ar : item.label_en}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </div>

      {/* User profile footer */}
      <div className="pt-4 border-t border-slate-100 space-y-2">
        <div className={`flex items-center gap-3 p-2 rounded-xl bg-slate-50 ${sidebarCollapsed ? 'justify-center p-1' : ''}`}>
          <Avatar name={user?.name || 'User'} size="sm" status="online" />
          {!sidebarCollapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-slate-800 truncate">{user?.name}</div>
              <div className="text-[10px] text-slate-400 truncate font-mono">{user?.email}</div>
            </div>
          )}
        </div>

        <button
          onClick={logout}
          className={`
            w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer
            ${sidebarCollapsed ? 'justify-center px-1' : ''}
          `}
          title={sidebarCollapsed ? t('nav.logout') : undefined}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!sidebarCollapsed && <span>{t('nav.logout')}</span>}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800">
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`
          hidden md:block sticky top-0 h-screen border-e border-slate-200/80 bg-white p-4 transition-all duration-200 z-30 shrink-0
          ${sidebarCollapsed ? 'w-20' : 'w-64'}
        `}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: language === 'ar' ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: language === 'ar' ? '100%' : '-100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 start-0 max-w-xs w-full bg-white p-6 shadow-2xl z-10 flex flex-col justify-between"
            >
              <div className="flex justify-end pb-2">
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SidebarContent />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Link to="/dashboard" className="hover:text-slate-900">
                لوحة التحكم
              </Link>
              <span className="text-slate-300">/</span>
              <span className="text-slate-800 font-bold capitalize">
                {user?.role_label[language]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="success" dot className="text-xs hidden sm:inline-flex">
              {t('app.status_operational')}
            </Badge>

            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              title="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-rose-700" />
              <span>{language === 'ar' ? 'English' : 'العربية'}</span>
            </button>
          </div>
        </header>

        {/* Content Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
