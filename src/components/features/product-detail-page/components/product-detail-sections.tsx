'use client'

import { useState, useEffect, useRef } from 'react'
import { useTranslations } from 'next-intl'
import {
  Star,
  ShieldCheck,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Building,
  Factory,
  RefreshCw,
  Users,
  HelpCircle,
  Mail,
  MessageSquare,
  FileText,
  Package,
} from 'lucide-react'
import Image from 'next/image'
import type {
  ProductDetailSpecificationRow,
  ProductDetailSellerViewModel,
} from '../types/product-detail-page'

interface ProductDetailSectionsProps {
  description: string
  specifications: ProductDetailSpecificationRow[]
  seller: ProductDetailSellerViewModel
  unit: string
}

export function ProductDetailSections({
  description,
  specifications,
  seller,
  unit,
}: ProductDetailSectionsProps) {
  const t = useTranslations('productDetail')
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null)
  const [inquiryStatus, setInquiryStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const tabContainerRef = useRef<HTMLDivElement>(null)

  const tabs = [
    { id: 'overview', label: t('tabOverview') },
    { id: 'parameters', label: t('tabParameters') },
    { id: 'profile', label: t('tabProfile') },
    { id: 'workshop', label: t('tabWorkshop') },
    { id: 'assembly', label: t('tabAssembly') },
    { id: 'visit', label: t('tabVisit') },
    { id: 'customization', label: t('tabCustomization') },
    { id: 'faq', label: t('tabFaq') },
  ]

  const handleTabClick = (id: string) => {
    setActiveTab(id)
    const element = document.getElementById(id)
    if (element) {
      const offset = 130
      const bodyRect = document.body.getBoundingClientRect().top
      const elementRect = element.getBoundingClientRect().top
      const elementPosition = elementRect - bodyRect
      const offsetPosition = elementPosition - offset

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      })
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150

      for (const tab of tabs) {
        const element = document.getElementById(tab.id)
        if (element) {
          const top = element.offsetTop
          const height = element.offsetHeight
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveTab(tab.id)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [tabs])

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index)
  }

  const handleSidebarInquiry = () => {
    setInquiryStatus('success')
    setTimeout(() => {
      setInquiryStatus('idle')
    }, 4000)
  }

  const packagingParameters = [
    { label: t('shippingHeading'), value: 'Standard Net Bags / Woven Bags' },
    { label: t('packageSize'), value: '45cm x 35cm x 25cm' },
    { label: t('grossWeight'), value: '10.5 kg' },
    { label: t('loadingPort'), value: 'Hai Phong Port / Cat Lai Port, Vietnam' },
    { label: t('supplyAbility'), value: '100 Tons / Month' },
    { label: t('deliveryLeadTime'), value: '7-14 Business Days' },
  ]

  const assemblySteps = [
    { key: 'stepHarvesting', descKey: 'stepHarvestingDesc' },
    { key: 'stepWashing', descKey: 'stepWashingDesc' },
    { key: 'stepGrading', descKey: 'stepGradingDesc' },
    { key: 'stepPacking', descKey: 'stepPackingDesc' },
    { key: 'stepCooling', descKey: 'stepCoolingDesc' },
  ]

  const customizationSteps = [
    { titleKey: 'customStep1Title', descKey: 'customStep1Desc' },
    { titleKey: 'customStep2Title', descKey: 'customStep2Desc' },
    { titleKey: 'customStep3Title', descKey: 'customStep3Desc' },
    { titleKey: 'customStep4Title', descKey: 'customStep4Desc' },
  ]

  const faqs = [
    { q: t('faqMoqQ'), a: t('faqMoqA') },
    { q: t('faqCustomQ'), a: t('faqCustomA') },
    { q: t('faqLeadQ'), a: t('faqLeadA') },
    { q: t('faqInspectionQ'), a: t('faqInspectionA') },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Sticky Tab Bar */}
      <div
        ref={tabContainerRef}
        className="sticky top-[64px] z-30 border-b border-border bg-surface shadow-sm dark:border-border dark:bg-surface-subtle"
      >
        <div className="mx-auto max-w-7xl px-4">
          <div className="no-scrollbar flex overflow-x-auto scroll-smooth whitespace-nowrap">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`border-b-2 px-5 py-4 text-sm font-semibold transition-colors focus:outline-none ${
                  activeTab === tab.id
                    ? 'border-primary-green-active text-primary-green-active'
                    : 'border-transparent text-content-muted hover:text-content-strong dark:hover:text-content'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Two-Column Content Layout */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-8 px-4 lg:grid-cols-12">
        {/* Left Column - Detailed Content Sections */}
        <div className="flex flex-col gap-8 lg:col-span-9">
          {/* Section 1: Overview */}
          <section
            id="overview"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-border/60 p-6 shadow-sm dark:border-border/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-outline-subtle pb-3 dark:border-border">
              <FileText className="text-primary-green-strong h-5 w-5" />
              <h2 className="text-lg font-bold text-content-strong dark:text-content-strong">
                {t('tabOverview')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-content dark:text-content">
              <p className="font-medium whitespace-pre-line text-content-strong dark:text-content">
                {description}
              </p>

              <div className="rounded-lg border border-outline-subtle bg-surface-subtle p-4 dark:border-border/40 dark:bg-surface-muted/20">
                <h3 className="mb-2.5 font-bold text-content-strong dark:text-content">
                  {t('keyProductHighlights')}
                </h3>
                <ul className="grid grid-cols-1 gap-2 text-xs md:grid-cols-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 text-success" />
                    <span>{t('highlightOrganic')}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 text-success" />
                    <span>{t('highlightSelected')}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 text-success" />
                    <span>{t('highlightNutrition')}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 text-success" />
                    <span>{t('highlightCertified')}</span>
                  </li>
                </ul>
              </div>

              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
                <Image
                  src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80"
                  alt={t('overviewDiagramAlt')}
                  fill
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="object-cover"
                />
              </div>
              <p className="mt-1 text-center text-xs text-content-muted italic">
                {t('figureOverviewCaption')}
              </p>
            </div>
          </section>

          {/* Section 2: Product Parameters */}
          <section
            id="parameters"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-border/60 p-6 shadow-sm dark:border-border/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-outline-subtle pb-3 dark:border-border">
              <Package className="text-primary-green-strong h-5 w-5" />
              <h2 className="text-lg font-bold text-content-strong dark:text-content-strong">
                {t('tabParameters')}
              </h2>
            </div>

            <div className="flex flex-col gap-6">
              <div>
                <h3 className="mb-3 text-sm font-bold text-content-strong dark:text-content">
                  {t('basicSpecifications')}
                </h3>
                <div className="overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
                  <table className="min-w-full divide-y divide-neutral-200 text-left text-xs dark:divide-neutral-800">
                    <caption className="sr-only">{t('specificationsTitle')}</caption>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                      {specifications.map((spec, index) => (
                        <tr
                          key={index}
                          className={
                            index % 2 === 0
                              ? 'bg-surface'
                              : 'bg-surface-subtle/20 dark:bg-surface-muted/10'
                          }
                        >
                          <td className="w-1/3 bg-surface-subtle/40 px-4 py-3 font-semibold text-content dark:bg-surface-muted/5 dark:text-content">
                            {spec.label}
                          </td>
                          <td className="px-4 py-3 text-content dark:text-content-muted">
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-bold text-content-strong dark:text-content">
                  {t('packagingDelivery')}
                </h3>
                <div className="overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
                  <table className="min-w-full divide-y divide-neutral-200 text-left text-xs dark:divide-neutral-800">
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                      {packagingParameters.map((param, index) => (
                        <tr
                          key={index}
                          className={
                            index % 2 === 0
                              ? 'bg-surface'
                              : 'bg-surface-subtle/20 dark:bg-surface-muted/10'
                          }
                        >
                          <td className="w-1/3 bg-surface-subtle/40 px-4 py-3 font-semibold text-content dark:bg-surface-muted/5 dark:text-content">
                            {param.label}
                          </td>
                          <td className="px-4 py-3 text-content dark:text-content-muted">
                            {param.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Company Profile */}
          <section
            id="profile"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-border/60 p-6 shadow-sm dark:border-border/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-outline-subtle pb-3 dark:border-border">
              <Building className="text-primary-green-strong h-5 w-5" />
              <h2 className="text-lg font-bold text-content-strong dark:text-content-strong">
                {t('tabProfile')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-content dark:text-content">
              <p>{t('companyDescription', { displayName: seller.displayName, unit })}</p>

              <div className="grid grid-cols-2 gap-3 rounded-lg border border-outline-subtle bg-surface-subtle p-4 text-center md:grid-cols-4 dark:border-border/40 dark:bg-surface-muted/20">
                <div className="flex flex-col">
                  <span className="text-primary-green-strong text-lg font-bold">2018</span>
                  <span className="text-[10px] tracking-wider text-content-muted uppercase">
                    {t('established')}
                  </span>
                </div>
                <div className="flex flex-col border-l border-border dark:border-border">
                  <span className="text-primary-green-strong text-lg font-bold">VietGAP</span>
                  <span className="text-[10px] tracking-wider text-content-muted uppercase">
                    {t('certificates')}
                  </span>
                </div>
                <div className="flex flex-col border-l border-border dark:border-border">
                  <span className="text-primary-green-strong text-lg font-bold">50+ Tons</span>
                  <span className="text-[10px] tracking-wider text-content-muted uppercase">
                    {t('monthlySupply')}
                  </span>
                </div>
                <div className="flex flex-col border-l border-border dark:border-border">
                  <span className="text-primary-green-strong text-lg font-bold">Japan, EU</span>
                  <span className="text-[10px] tracking-wider text-content-muted uppercase">
                    {t('exportMarkets')}
                  </span>
                </div>
              </div>

              <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
                    <Image
                      src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80"
                      alt={t('companyHqAlt')}
                      fill
                      sizes="300px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-content-muted">
                    {t('corporateHqOffice')}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
                    <Image
                      src="https://images.unsplash.com/photo-1590247813693-5541d1c609fd?auto=format&fit=crop&w=400&q=80"
                      alt={t('gradingWorkshopAlt')}
                      fill
                      sizes="300px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-content-muted">
                    {t('haccpWorkshop')}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
                    <Image
                      src="https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=400&q=80"
                      alt={t('farmBaseAlt')}
                      fill
                      sizes="300px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-content-muted">{t('highTechFarm')}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Workshop */}
          <section
            id="workshop"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-border/60 p-6 shadow-sm dark:border-border/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-outline-subtle pb-3 dark:border-border">
              <Factory className="text-primary-green-strong h-5 w-5" />
              <h2 className="text-lg font-bold text-content-strong dark:text-content-strong">
                {t('tabWorkshop')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-content dark:text-content">
              <p>{t('workshopDescription')}</p>

              <div className="mt-2 grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
                    <Image
                      src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80"
                      alt={t('processingLineAlt')}
                      fill
                      sizes="400px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-content-muted">
                    {t('semiAutomated')}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
                    <Image
                      src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80"
                      alt={t('coldStorageAlt')}
                      fill
                      sizes="400px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-content-muted">
                    {t('tempControlled')}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5: Assembly Process */}
          <section
            id="assembly"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-border/60 p-6 shadow-sm dark:border-border/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-outline-subtle pb-3 dark:border-border">
              <RefreshCw className="text-primary-green-strong h-5 w-5" />
              <h2 className="text-lg font-bold text-content-strong dark:text-content-strong">
                {t('tabAssembly')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-content dark:text-content">
              <p>{t('assemblyDescription')}</p>

              <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-5">
                {assemblySteps.map((s, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center rounded-lg border border-border/50 bg-surface-subtle p-3 text-center dark:border-border/40 dark:bg-surface-muted/20"
                  >
                    <span className="mb-2 rounded-full bg-primary-green-active px-2 py-0.5 text-[10px] font-extrabold text-on-color dark:bg-primary-green-active dark:text-content-strong">
                      {t('stepBadge', { step: String(idx + 1).padStart(2, '0') })}
                    </span>
                    <h3 className="mb-1 text-xs font-bold text-content-strong dark:text-content">
                      {t(s.key)}
                    </h3>
                    <p className="text-[10px] leading-relaxed text-content-muted">{t(s.descKey)}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 6: Customer Visit */}
          <section
            id="visit"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-border/60 p-6 shadow-sm dark:border-border/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-outline-subtle pb-3 dark:border-border">
              <Users className="text-primary-green-strong h-5 w-5" />
              <h2 className="text-lg font-bold text-content-strong dark:text-content-strong">
                {t('tabVisit')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-content dark:text-content">
              <p>{t('visitDescription')}</p>

              <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
                    <Image
                      src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80"
                      alt={t('overseasBuyerVisitAlt')}
                      fill
                      sizes="400px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-content-muted">
                    {t('inspectionAudit')}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
                    <Image
                      src="https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?auto=format&fit=crop&w=600&q=80"
                      alt={t('agriExpoAlt')}
                      fill
                      sizes="400px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-content-muted">
                    {t('sourcingExpo')}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 7: Product Customization Process */}
          <section
            id="customization"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-border/60 p-6 shadow-sm dark:border-border/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-outline-subtle pb-3 dark:border-border">
              <RefreshCw className="text-primary-green-strong h-5 w-5" />
              <h2 className="text-lg font-bold text-content-strong dark:text-content-strong">
                {t('tabCustomization')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-content dark:text-content">
              <p>{t('customizationDescription')}</p>

              <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-4">
                {customizationSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-1.5 rounded-lg border border-outline-subtle bg-surface-subtle/50 p-4 dark:border-border/40 dark:bg-surface-muted/10"
                  >
                    <h3 className="text-primary-green-strong text-xs font-semibold">{t(step.titleKey)}</h3>
                    <p className="text-[11px] leading-normal text-content-muted">{t(step.descKey)}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 8: FAQ */}
          <section
            id="faq"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-border/60 p-6 shadow-sm dark:border-border/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-outline-subtle pb-3 dark:border-border">
              <HelpCircle className="text-primary-green-strong h-5 w-5" />
              <h2 className="text-lg font-bold text-content-strong dark:text-content-strong">
                {t('tabFaq')}
              </h2>
            </div>

            <div className="flex flex-col gap-3">
              {faqs.map((faq, index) => {
                const isOpen = expandedFaq === index
                return (
                  <div
                    key={index}
                    className="overflow-hidden rounded-lg border border-border/50 transition-colors dark:border-border/60"
                  >
                    <button
                      onClick={() => toggleFaq(index)}
                      className="flex w-full items-center justify-between bg-surface-subtle/50 p-4 text-left text-xs font-bold text-content-strong transition-colors hover:bg-surface-muted/50 focus:outline-none md:text-sm dark:bg-surface-muted/10 dark:text-content dark:hover:bg-surface-muted/30"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-content-muted" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-content-muted" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="bg-surface border-t border-outline-subtle p-4 text-xs leading-relaxed text-content md:text-sm dark:border-border dark:text-content-muted">
                        {faq.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        {/* Right Column - Sticky Supplier Sidebar */}
        <aside className="z-20 flex w-full flex-col gap-4 lg:sticky lg:top-[130px] lg:col-span-3">
          <div className="bg-surface rounded-xl border border-border/60 p-5 shadow-sm dark:border-border/40">
            <h3 className="mb-4 text-xs font-bold tracking-wider text-content-muted uppercase">
              {t('supplierTitle')}
            </h3>

            <div className="flex flex-col items-center gap-3 text-center">
              <div className="border-primary-green-strong relative h-16 w-16 overflow-hidden rounded-full border-2 bg-surface-muted p-0.5">
                <Image
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80"
                  alt={t('sourcingRepresentative')}
                  fill
                  sizes="64px"
                  className="rounded-full object-cover"
                />
              </div>

              <div className="flex flex-col gap-0.5">
                <h3 className="text-sm font-bold text-content-strong dark:text-content-strong">
                  {t('sourcingRepresentative')}
                </h3>
                <span className="text-[10px] font-medium text-content-muted">
                  {t('sourcingRepresentativeRole')}
                </span>
              </div>

              {seller.isVerified && (
                <div className="flex items-center gap-0.5 rounded border border-primary-green-border bg-primary-green-soft px-2 py-0.5 text-[9px] font-bold text-primary-green-active dark:border-primary-green-active/40 dark:bg-primary-green-deep/20 dark:text-primary-green-active">
                  <ShieldCheck className="h-3 w-3 fill-primary-green-strong text-on-color dark:text-primary-green-deep" />
                  <span>{t('verifiedSupplier')}</span>
                </div>
              )}

              <hr className="my-1 w-full border-outline-subtle dark:border-border" />

              <h3 className="text-xs font-semibold text-content dark:text-content">
                {seller.displayName}
              </h3>

              <div className="mt-2 flex w-full flex-col gap-2 text-xs text-content-muted">
                <div className="flex items-center justify-between">
                  <span>{t('ratingLabel')}</span>
                  <div className="flex items-center gap-0.5">
                    <Star className="h-3.5 w-3.5 fill-rating text-rating" />
                    <span className="font-bold text-content dark:text-content">
                      {seller.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span>{t('responseLabel')}</span>
                  <span className="font-medium text-content dark:text-content">
                    {seller.responseRate}%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span>{t('experienceLabel')}</span>
                  <span className="font-medium text-content dark:text-content">
                    {t('yearsLabel', { count: seller.yearsActive })}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <span>{t('locationLabel')}</span>
                  <span className="max-w-[120px] truncate text-right font-medium text-content dark:text-content">
                    {seller.location}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex w-full flex-col gap-2">
                <button
                  type="button"
                  onClick={handleSidebarInquiry}
                  className="bg-primary-green-strong text-on-color focus:ring-primary-green-strong flex w-full items-center justify-center gap-1.5 rounded-md py-2.5 text-xs font-semibold transition-colors hover:bg-primary-green-active active:bg-primary-green-deep focus:ring-1 focus:outline-none"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{t('sendInquiry')}</span>
                </button>
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-1.5 rounded-md border border-outline-strong py-2.5 text-xs font-semibold text-content transition-colors hover:bg-surface-subtle focus:outline-none dark:border-outline-strong dark:text-content dark:hover:bg-surface-muted"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-content-muted" />
                  <span>{t('contactNow')}</span>
                </button>
              </div>

              {inquiryStatus === 'success' && (
                <p className="mt-1 text-[10px] font-semibold text-success" role="alert">
                  {t('inquirySuccess')}
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
