import React from 'react'
import { motion } from 'framer-motion'
import {
  Award,
  Calendar,
  HeartHandshake,
  Sparkles,
  Users,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { AnimatedCounter } from '../../../components/motion/AnimatedCounter'

interface ImpactStatsSectionProps {
  stats: Record<string, string>
}

function extractNumericDisplay(raw: string | undefined, fallback: string): string {
  if (!raw || !raw.trim()) return fallback
  const match = raw.trim().match(/[+-]?\d[\d,.]*%?|\d[\d,.]*[+%]?/)
  if (!match) return raw.trim()

  const trimmed = raw.trim()
  // Preserve leading '+' or trailing '+' / '%' cleanly
  const leadingPlus = trimmed.startsWith('+') && !match[0].startsWith('+') ? '+' : ''
  return `${leadingPlus}${match[0]}`
}

export const ImpactStatsSection: React.FC<ImpactStatsSectionProps> = ({ stats }) => {
  const { t } = useLanguage()

  const items = [
    {
      key: 'events',
      value: extractNumericDisplay(stats.events_count, '+35'),
      label: t('cms.home.stat_events_label'),
      description: t('cms.home.stat_events_desc'),
      icon: Calendar,
      accent: 'from-brand-500 to-cerulean-500',
      iconBg: 'bg-brand-50 text-brand-700 border-brand-100',
      duration: 1.5,
    },
    {
      key: 'attendees',
      value: extractNumericDisplay(stats.attendees_count, '+12,000'),
      label: t('cms.home.stat_attendees_label'),
      description: t('cms.home.stat_attendees_desc'),
      icon: Users,
      accent: 'from-lavender-500 to-lavender-700',
      iconBg: 'bg-lavender-50 text-lavender-700 border-lavender-100',
      duration: 1.9,
    },
    {
      key: 'satisfaction',
      value: extractNumericDisplay(stats.satisfaction_rate, '98%'),
      label: t('cms.home.stat_satisfaction_label'),
      description: t('cms.home.stat_satisfaction_desc'),
      icon: Award,
      accent: 'from-brand-600 to-brand-400',
      iconBg: 'bg-brand-50 text-brand-700 border-brand-100',
      duration: 1.6,
    },
    {
      key: 'volunteers',
      value: extractNumericDisplay(stats.volunteers_count, '+250'),
      label: t('cms.home.stat_volunteers_label'),
      description: t('cms.home.stat_volunteers_desc'),
      icon: HeartHandshake,
      accent: 'from-lavender-500 to-brand-500',
      iconBg: 'bg-lavender-50 text-lavender-700 border-lavender-100',
      duration: 1.7,
    },
  ]

  return (
    <section className="relative">
      <div className="relative overflow-hidden rounded-[2rem] bg-white border border-slate-200/80 shadow-[0_20px_60px_-30px_rgba(15,23,42,0.12)] p-6 sm:p-10 lg:p-12">
        {/* Soft architectural background glow */}
        <div className="absolute -top-24 -end-24 w-72 h-72 rounded-full bg-brand-100/50 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -start-24 w-72 h-72 rounded-full bg-lavender-100/60 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-8 sm:space-y-10">
          {/* Editorial Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="space-y-2.5 text-center lg:text-start">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-100 text-brand-700 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                <span>{t('cms.home.impact_badge')}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
                {t('cms.home.impact_title')}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-slate-500 max-w-md mx-auto lg:mx-0 text-center lg:text-end leading-relaxed">
              {t('cms.home.impact_subtitle')}
            </p>
          </div>

          {/* Architectural Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {items.map((item, idx) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.07 }}
                  className="group relative overflow-hidden rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-200/75 hover:border-brand-200/80 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-950/5 flex flex-col justify-between gap-5"
                >
                  {/* Delicate top gradient hairline */}
                  <div
                    className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${item.accent} opacity-75 group-hover:opacity-100 transition-opacity`}
                  />

                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${item.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-400 tracking-widest">
                      0{idx + 1}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div
                      dir="ltr"
                      className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-none text-start rtl:text-right"
                    >
                      <AnimatedCounter value={item.value} duration={item.duration} />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-800 pt-1">
                      {item.label}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
