import React, { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import {
  Sparkles,
  Globe,
  Menu,
  X,
  LogIn,
  LayoutDashboard,
  Heart,
  Calendar,
  Layers,
  Palette,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import { Badge } from '../components/common/Badge'

export const PublicLayout: React.FC = () => {
  const { language, setLanguage, t } = useLanguage()
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar')
  }

  const navLinks = [
    { key: 'home', label: t('nav.home'), path: '/' },
    { key: 'about', label: t('nav.about'), path: '/about' },
    { key: 'contact', label: t('nav.contact'), path: '/contact' },
    { key: 'events', label: t('nav.events'), path: '/events', icon: <Calendar className="w-3.5 h-3.5" /> },
    { key: 'design_system', label: t('nav.design_system'), path: '/design-system', icon: <Palette className="w-3.5 h-3.5" /> },
    { key: 'donate', label: t('nav.donate'), path: '/donate', icon: <Heart className="w-3.5 h-3.5 text-rose-500" /> },
  ]

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Platform Name */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-700 via-rose-800 to-rose-950 flex items-center justify-center text-white shadow-md shadow-rose-900/10 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-rose-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight">
                  {t('app.title')}
                </span>
                <Badge variant="neutral" className="text-[10px] hidden sm:inline-flex">
                  {t('app.phase_badge')}
                </Badge>
              </div>
              <p className="text-[11px] text-slate-500 hidden md:block">
                {t('app.subtitle')}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.key}
                to={link.path}
                className={`
                  px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 flex items-center gap-1.5
                  ${isActive(link.path)
                    ? 'bg-rose-50 text-rose-700 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }
                `}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              title="Toggle Language / تغيير اللغة"
            >
              <Globe className="w-3.5 h-3.5 text-rose-700" />
              <span>{language === 'ar' ? 'English' : 'العربية'}</span>
            </button>

            {/* Auth / Dashboard Button */}
            {isAuthenticated && user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold shadow-sm transition-all"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('nav.dashboard')}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-rose-300" />
                <span>{t('nav.login')}</span>
              </Link>
            )}

            {/* Mobile Hamburger Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open mobile menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: language === 'ar' ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: language === 'ar' ? '100%' : '-100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 start-0 max-w-xs w-full bg-white shadow-2xl p-6 flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-rose-700 text-white flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-rose-200" />
                    </div>
                    <span className="font-bold text-slate-900">{t('app.title')}</span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1.5">
                  {navLinks.map((link) => (
                    <Link
                      key={link.key}
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`
                        flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors
                        ${isActive(link.path)
                          ? 'bg-rose-50 text-rose-700'
                          : 'text-slate-700 hover:bg-slate-50'
                        }
                      `}
                    >
                      {link.icon}
                      <span>{link.label}</span>
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="pt-6 border-t border-slate-100 space-y-3">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 rounded-xl bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>{t('nav.dashboard')}</span>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{t('nav.login')}</span>
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Rich Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-100 text-xs">
            {/* Column 1: Brand */}
            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-700 text-white flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="font-bold text-base text-slate-900">{t('app.title')}</span>
              </div>
              <p className="text-slate-500 leading-relaxed max-w-md text-xs">
                {t('app.subtitle')}. منصة شاملة لتنظيم الفعاليات، إصدار التذاكر الإلكترونية برمز QR، جمع التبرعات، وإدارة كوادر فرق العمل.
              </p>
            </div>

            {/* Column 2: Navigation */}
            <div className="space-y-2.5">
              <h6 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">روابط سريعة</h6>
              <ul className="space-y-2 text-slate-600">
                <li><Link to="/" className="hover:text-rose-700 transition-colors">{t('nav.home')}</Link></li>
                <li><Link to="/about" className="hover:text-rose-700 transition-colors">{t('nav.about')}</Link></li>
                <li><Link to="/contact" className="hover:text-rose-700 transition-colors">{t('nav.contact')}</Link></li>
                <li><Link to="/design-system" className="hover:text-rose-700 transition-colors">{t('nav.design_system')}</Link></li>
              </ul>
            </div>

            {/* Column 3: Tech & Standards */}
            <div className="space-y-2.5">
              <h6 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">المعايير التقنية</h6>
              <ul className="space-y-1.5 text-slate-500">
                <li>• Laravel 12 REST API</li>
                <li>• React 19 + TypeScript</li>
                <li>• Tailwind CSS & Framer Motion</li>
                <li>• Clean Modular Architecture</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-rose-700" />
              <span>{t('footer.rights')}</span>
            </div>
            <div>{t('footer.built_with')}</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
