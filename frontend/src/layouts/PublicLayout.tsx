import React, { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import {
  Globe,
  Menu,
  X,
  LogIn,
  LayoutDashboard,
  Heart,
  Calendar,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import { BrandLogo } from '../components/common/BrandLogo'
import { FloatingDonateButton } from '../components/common/FloatingDonateButton'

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
    { key: 'join', label: t('nav.join'), path: '/join' },
    { key: 'donate', label: t('nav.donate'), path: '/donate', icon: <Heart className="w-3.5 h-3.5 text-brand-500" /> },
  ]

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 overflow-x-clip">

      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">

          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <BrandLogo
              variant="horizontal"
              size="md"
              alt={t('app.title')}
              className="h-9 sm:h-11 transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.key}
                to={link.path}
                className={`
                  px-3 xl:px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 flex items-center gap-1.5
                  ${isActive(link.path)
                    ? 'bg-brand-50 text-brand-700 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }
                `}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">

            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap shrink-0 shadow-xs transition-colors cursor-pointer"
              title="Toggle Language / تغيير اللغة"
            >
              <Globe className="w-3.5 h-3.5 text-brand-700 shrink-0" />
              <span>{language === 'ar' ? 'English' : 'العربية'}</span>
            </button>

            {isAuthenticated && user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-brand-700 to-brand-600 hover:from-brand-800 hover:to-brand-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 shadow-sm shadow-brand-700/20 transition-all"
              >
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t('nav.dashboard')}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-brand-700 via-brand-600 to-cerulean-600 hover:from-brand-800 hover:via-brand-700 hover:to-brand-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 shadow-sm shadow-brand-700/20 transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-lavender-200 shrink-0" />
                <span>{t('nav.login')}</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
              aria-label="Open mobile menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ x: language === 'ar' ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: language === 'ar' ? '100%' : '-100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 start-0 max-w-xs w-full bg-white shadow-2xl p-6 flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center">
                    <BrandLogo variant="horizontal" size="sm" alt={t('app.title')} className="h-9" />
                  </Link>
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
                          ? 'bg-brand-50 text-brand-700'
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
                    className="w-full py-2.5 rounded-xl bg-brand-700 text-white text-xs font-semibold flex items-center justify-center gap-2"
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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-100 text-xs">

            <div className="space-y-3 md:col-span-2">
              <Link to="/" className="inline-flex items-center">
                <BrandLogo variant="horizontal" size="md" alt={t('app.title')} className="h-10 sm:h-11" />
              </Link>
              <p className="text-slate-500 leading-relaxed max-w-md text-xs">
                {language === 'ar'
                  ? `${t('app.subtitle')}. منصة شاملة لتنظيم الفعاليات، إصدار التذاكر الإلكترونية برمز QR، جمع التبرعات، وإدارة كوادر فرق العمل.`
                  : `${t('app.subtitle')}. A comprehensive platform for organizing events, QR digital ticketing, donations, and managing volunteer teams.`}
              </p>
            </div>

            <div className="space-y-2.5">
              <h6 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                {language === 'ar' ? 'روابط سريعة' : 'Quick Links'}
              </h6>
              <ul className="space-y-2 text-slate-600">
                <li><Link to="/" className="hover:text-brand-700 transition-colors">{t('nav.home')}</Link></li>
                <li><Link to="/about" className="hover:text-brand-700 transition-colors">{t('nav.about')}</Link></li>
                <li><Link to="/contact" className="hover:text-brand-700 transition-colors">{t('nav.contact')}</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h6 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                {language === 'ar' ? 'المشاركة والفعاليات' : 'Get Involved'}
              </h6>
              <ul className="space-y-2 text-slate-600">
                <li><Link to="/events" className="hover:text-brand-700 transition-colors">{t('nav.events')}</Link></li>
                <li><Link to="/join" className="hover:text-brand-700 transition-colors">{t('nav.join')}</Link></li>
                <li><Link to="/donate" className="hover:text-brand-700 transition-colors">{t('nav.donate')}</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <BrandLogo variant="center" size="xs" alt={t('app.title')} className="h-5" />
              <span>{t('footer.rights')}</span>
            </div>
            <div>{t('footer.built_with')}</div>
          </div>
        </div>
      </footer>

      <FloatingDonateButton />
    </div>
  )
}
