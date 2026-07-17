'use client'

import { useState, useEffect, useRef } from 'react'
import { useTranslations } from 'next-intl'
import {
  Star,
  ShieldCheck,
  MapPin,
  CheckCircle,
  Percent,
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

  // Handle Tab Click and Smooth Scroll
  const handleTabClick = (id: string) => {
    setActiveTab(id)
    const element = document.getElementById(id)
    if (element) {
      const offset = 130 // height of sticky header + sticky tab bar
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

  // Scrollspy to update active tab based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150 // offset for detection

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

  // FAQ Accordion Toggle
  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index)
  }

  // Mock Inquiry Action
  const handleSidebarInquiry = () => {
    setInquiryStatus('success')
    setTimeout(() => {
      setInquiryStatus('idle')
    }, 4000)
  }

  // Generate mock agricultural parameters
  const packagingParameters = [
    { label: t('shippingHeading'), value: 'Standard Net Bags / Woven Bags' },
    { label: 'Package Size', value: '45cm x 35cm x 25cm' },
    { label: 'Gross Weight', value: '10.5 kg' },
    { label: 'Loading Port', value: 'Hai Phong Port / Cat Lai Port, Vietnam' },
    { label: 'Supply Ability', value: '100 Tons / Month' },
    { label: 'Delivery Lead Time', value: '7-14 Business Days' },
  ]

  // FAQs data
  const faqs = [
    { q: t('faqMoqQ'), a: t('faqMoqA') },
    { q: t('faqCustomQ'), a: t('faqCustomA') },
    { q: t('faqLeadQ'), a: t('faqLeadA') },
    {
      q: 'Do you support third-party quality inspection?',
      a: 'Yes, we welcome SGS, Bureau Veritas, or any customer-appointed third-party inspectors to audit and test our products before shipping.',
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Sticky Tab Bar */}
      <div
        ref={tabContainerRef}
        className="sticky top-[64px] z-30 border-b border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
      >
        <div className="mx-auto max-w-7xl px-4">
          <div className="no-scrollbar flex overflow-x-auto scroll-smooth whitespace-nowrap">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`border-b-2 px-5 py-4 text-sm font-semibold transition-colors focus:outline-none ${
                  activeTab === tab.id
                    ? 'border-brand text-brand'
                    : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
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
        {/* Left Column - Detailed Content Sections (approx 75%) */}
        <div className="flex flex-col gap-8 lg:col-span-9">
          {/* Section 1: Overview */}
          <section
            id="overview"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-neutral-200/60 p-6 shadow-sm dark:border-neutral-800/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
              <FileText className="text-brand h-5 w-5" />
              <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-50">
                {t('tabOverview')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              <p className="font-medium whitespace-pre-line text-neutral-800 dark:text-neutral-200">
                {description}
              </p>

              <div className="rounded-lg border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-800/40 dark:bg-neutral-800/20">
                <h3 className="mb-2.5 font-bold text-neutral-800 dark:text-neutral-200">
                  Key Product Highlights
                </h3>
                <ul className="grid grid-cols-1 gap-2 text-xs md:grid-cols-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 text-green-600" />
                    <span>100% natural organic agriculture production</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 text-green-600" />
                    <span>Strictly selected for size and premium quality</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 text-green-600" />
                    <span>Rich nutrition profile, fresh and healthy packaging</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 text-green-600" />
                    <span>HACCP & VietGAP certified export standards</span>
                  </li>
                </ul>
              </div>

              {/* Product overview visual placeholder */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
                <Image
                  src="https://placehold.co/800x450/f8fafc/0f172a.png?text=Product+Overview+Diagram"
                  alt="Sơ đồ tổng quan sản phẩm"
                  fill
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="object-cover"
                />
              </div>
              <p className="mt-1 text-center text-xs text-neutral-500 italic">
                Figure 1: Product overview specifications and sorting diagram representation.
              </p>
            </div>
          </section>

          {/* Section 2: Product Parameters */}
          <section
            id="parameters"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-neutral-200/60 p-6 shadow-sm dark:border-neutral-800/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
              <Package className="text-brand h-5 w-5" />
              <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-50">
                {t('tabParameters')}
              </h2>
            </div>

            <div className="flex flex-col gap-6">
              {/* Table 1: Basic Specifications */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  Basic Specifications (Thông số cơ bản)
                </h3>
                <div className="overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
                  <table className="min-w-full divide-y divide-neutral-200 text-left text-xs dark:divide-neutral-800">
                    <caption className="sr-only">{t('specificationsTitle')}</caption>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                      {specifications.map((spec, index) => (
                        <tr
                          key={index}
                          className={
                            index % 2 === 0
                              ? 'bg-surface'
                              : 'bg-neutral-50/20 dark:bg-neutral-800/10'
                          }
                        >
                          <td className="w-1/3 bg-neutral-50/40 px-4 py-3 font-semibold text-neutral-700 dark:bg-neutral-800/5 dark:text-neutral-300">
                            {spec.label}
                          </td>
                          <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Table 2: Packaging & Delivery */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  Packaging & Delivery (Đóng gói & Giao nhận)
                </h3>
                <div className="overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
                  <table className="min-w-full divide-y divide-neutral-200 text-left text-xs dark:divide-neutral-800">
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                      {packagingParameters.map((param, index) => (
                        <tr
                          key={index}
                          className={
                            index % 2 === 0
                              ? 'bg-surface'
                              : 'bg-neutral-50/20 dark:bg-neutral-800/10'
                          }
                        >
                          <td className="w-1/3 bg-neutral-50/40 px-4 py-3 font-semibold text-neutral-700 dark:bg-neutral-800/5 dark:text-neutral-300">
                            {param.label}
                          </td>
                          <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">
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
            className="bg-surface scroll-mt-[130px] rounded-xl border border-neutral-200/60 p-6 shadow-sm dark:border-neutral-800/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
              <Building className="text-brand h-5 w-5" />
              <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-50">
                {t('tabProfile')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              <p>
                <strong>{seller.displayName}</strong> is a premier verified supplier in local
                agricultural industry. Established in 2018, the cooperative operates modern
                high-tech farms and processing hubs, adhering strictly to global standards like
                VietGAP, GlobalGAP, and ISO. We strive to provide premium quality {unit} with
                transparent origin and sustainable agriculture footprints.
              </p>

              <div className="grid grid-cols-2 gap-3 rounded-lg border border-neutral-100 bg-neutral-50 p-4 text-center md:grid-cols-4 dark:border-neutral-800/40 dark:bg-neutral-800/20">
                <div className="flex flex-col">
                  <span className="text-brand text-lg font-bold">2018</span>
                  <span className="text-[10px] tracking-wider text-neutral-500 uppercase">
                    Established
                  </span>
                </div>
                <div className="flex flex-col border-l border-neutral-200 dark:border-neutral-800">
                  <span className="text-brand text-lg font-bold">VietGAP</span>
                  <span className="text-[10px] tracking-wider text-neutral-500 uppercase">
                    Certificates
                  </span>
                </div>
                <div className="flex flex-col border-l border-neutral-200 dark:border-neutral-800">
                  <span className="text-brand text-lg font-bold">50+ Tons</span>
                  <span className="text-[10px] tracking-wider text-neutral-500 uppercase">
                    Monthly Supply
                  </span>
                </div>
                <div className="flex flex-col border-l border-neutral-200 dark:border-neutral-800">
                  <span className="text-brand text-lg font-bold">Japan, EU</span>
                  <span className="text-[10px] tracking-wider text-neutral-500 uppercase">
                    Export Markets
                  </span>
                </div>
              </div>

              {/* Company photos grid */}
              <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
                    <Image
                      src="https://placehold.co/400x300/e2e8f0/1e293b.png?text=Company+Headquarters"
                      alt="Văn phòng làm việc"
                      fill
                      sizes="300px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-neutral-500">
                    Corporate HQ & Office
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
                    <Image
                      src="https://placehold.co/400x300/e2e8f0/1e293b.png?text=Sorting+Workshop"
                      alt="Khu vực sơ chế"
                      fill
                      sizes="300px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-neutral-500">
                    HACCP Grading Workshop
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
                    <Image
                      src="https://placehold.co/400x300/e2e8f0/1e293b.png?text=Greenhouse+Farm"
                      alt="Nông trại nhà màng"
                      fill
                      sizes="300px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-neutral-500">High-Tech Farm Base</span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Workshop */}
          <section
            id="workshop"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-neutral-200/60 p-6 shadow-sm dark:border-neutral-800/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
              <Factory className="text-brand h-5 w-5" />
              <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-50">
                {t('tabWorkshop')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              <p>
                Our cooperative maintains a modern processing workshop covering an area of 5,000
                square meters. The facilities are equipped with automated grading lines, dry
                cleaning systems, and temperature-controlled cold rooms to maintain freshness and
                lock in quality from harvest to shipping.
              </p>

              <div className="mt-2 grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
                    <Image
                      src="https://placehold.co/600x375/e2e8f0/1e293b.png?text=Processing+Line"
                      alt="Dây chuyền chế biến"
                      fill
                      sizes="400px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-neutral-500">
                    Semi-Automated Washing & Sizing
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
                    <Image
                      src="https://placehold.co/600x375/e2e8f0/1e293b.png?text=Cold+Storage+Warehouse"
                      alt="Kho lạnh bảo quản"
                      fill
                      sizes="400px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-neutral-500">
                    2-5°C Temperature Controlled Logistics
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5: Assembly Process */}
          <section
            id="assembly"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-neutral-200/60 p-6 shadow-sm dark:border-neutral-800/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
              <RefreshCw className="text-brand h-5 w-5" />
              <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-50">
                {t('tabAssembly')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              <p>
                Our rigorous harvesting and grading workflow ensures that only top-quality produce
                reaches clients, maximizing shelf-life and meeting export visual standards.
              </p>

              {/* Step flow display */}
              <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-5">
                {[
                  {
                    step: '01',
                    title: 'Harvesting',
                    desc: 'Handpicked at peak maturity from organic fields',
                  },
                  { step: '02', title: 'Washing', desc: 'Double water wash & clean air drying' },
                  { step: '03', title: 'Grading', desc: 'Sized & checked for blemishes' },
                  { step: '04', title: 'Packing', desc: 'Sterile bag/carton sealing' },
                  { step: '05', title: 'Cooling', desc: 'Rapid cooling & dry storage' },
                ].map((s, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center rounded-lg border border-neutral-200/50 bg-neutral-50 p-3 text-center dark:border-neutral-800/40 dark:bg-neutral-800/20"
                  >
                    <span className="mb-2 rounded-full bg-red-700 px-2 py-0.5 text-[10px] font-extrabold text-white dark:bg-red-800 dark:text-neutral-100">
                      STEP {s.step}
                    </span>
                    <h3 className="mb-1 text-xs font-bold text-neutral-800 dark:text-neutral-200">
                      {s.title}
                    </h3>
                    <p className="text-[10px] leading-relaxed text-neutral-500">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 6: Customer Visit */}
          <section
            id="visit"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-neutral-200/60 p-6 shadow-sm dark:border-neutral-800/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
              <Users className="text-brand h-5 w-5" />
              <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-50">
                {t('tabVisit')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              <p>
                We welcome global buyers and inspection delegates to visit our farms and packing
                facilities. Our export team regularly hosts visitors from Japan, South Korea, China,
                and Europe to discuss bulk logistics, quality agreements, and customized packaging
                options.
              </p>

              <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
                    <Image
                      src="https://placehold.co/600x375/e2e8f0/1e293b.png?text=Overseas+Buyers+Visit"
                      alt="Khách quốc tế tham quan"
                      fill
                      sizes="400px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-neutral-500">
                    Bulk Buyer Quality Inspection Audit
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
                    <Image
                      src="https://placehold.co/600x375/e2e8f0/1e293b.png?text=Exhibition+Booth"
                      alt="Hội chợ nông sản"
                      fill
                      sizes="400px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="text-center text-xs text-neutral-500">
                    VietAgri International Sourcing Expo
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 7: Product Customization Process */}
          <section
            id="customization"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-neutral-200/60 p-6 shadow-sm dark:border-neutral-800/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
              <RefreshCw className="text-brand h-5 w-5" />
              <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-50">
                {t('tabCustomization')}
              </h2>
            </div>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              <p>
                We offer OEM/ODM packaging solutions for bulk buyers, distributors, and supermarket
                chains. We can customize bag types, net weights, labels, and design shipping cartons
                with your brand logo.
              </p>

              {/* Customization steps */}
              <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-4">
                {[
                  {
                    title: '1. Sourcing Demand',
                    desc: 'Client specifies parameters, weights, and packaging styles.',
                  },
                  {
                    title: '2. Mockup & Samples',
                    desc: 'We prepare sample designs and mock packagings for review.',
                  },
                  {
                    title: '3. Bulk Production',
                    desc: 'Fresh harvest and customized packaging matching specifications.',
                  },
                  {
                    title: '4. Export Logistics',
                    desc: 'Customs clearance handling and door-to-port shipping support.',
                  },
                ].map((step, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-1.5 rounded-lg border border-neutral-100 bg-neutral-50/50 p-4 dark:border-neutral-800/40 dark:bg-neutral-800/10"
                  >
                    <h3 className="text-brand text-xs font-semibold">{step.title}</h3>
                    <p className="text-[11px] leading-normal text-neutral-500">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 8: FAQ */}
          <section
            id="faq"
            className="bg-surface scroll-mt-[130px] rounded-xl border border-neutral-200/60 p-6 shadow-sm dark:border-neutral-800/40"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
              <HelpCircle className="text-brand h-5 w-5" />
              <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-50">
                {t('tabFaq')}
              </h2>
            </div>

            {/* Interactive accordion FAQ list */}
            <div className="flex flex-col gap-3">
              {faqs.map((faq, index) => {
                const isOpen = expandedFaq === index
                return (
                  <div
                    key={index}
                    className="overflow-hidden rounded-lg border border-neutral-200/50 transition-colors dark:border-neutral-800/60"
                  >
                    <button
                      onClick={() => toggleFaq(index)}
                      className="flex w-full items-center justify-between bg-neutral-50/50 p-4 text-left text-xs font-bold text-neutral-800 transition-colors hover:bg-neutral-100/50 focus:outline-none md:text-sm dark:bg-neutral-800/10 dark:text-neutral-200 dark:hover:bg-neutral-800/30"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-neutral-500" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-neutral-500" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="bg-surface border-t border-neutral-100 p-4 text-xs leading-relaxed text-neutral-600 md:text-sm dark:border-neutral-800 dark:text-neutral-400">
                        {faq.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        {/* Right Column - Sticky Supplier Sidebar (approx 25%) */}
        <aside className="z-20 flex w-full flex-col gap-4 lg:sticky lg:top-[130px] lg:col-span-3">
          <div className="bg-surface rounded-xl border border-neutral-200/60 p-5 shadow-sm dark:border-neutral-800/40">
            <h3 className="mb-4 text-xs font-bold tracking-wider text-neutral-500 uppercase">
              {t('supplierTitle')}
            </h3>

            {/* Representative profile box */}
            <div className="flex flex-col items-center gap-3 text-center">
              {/* Fake Nancy Representative face */}
              <div className="border-brand relative h-16 w-16 overflow-hidden rounded-full border-2 bg-neutral-100 p-0.5">
                <Image
                  src="https://placehold.co/100x100/ecfdf5/047857.png?text=Nancy"
                  alt={t('sourcingRepresentative')}
                  fill
                  sizes="64px"
                  className="rounded-full object-cover"
                />
              </div>

              <div className="flex flex-col gap-0.5">
                <h3 className="text-sm font-bold text-neutral-800 dark:text-neutral-50">
                  {t('sourcingRepresentative')}
                </h3>
                <span className="text-[10px] font-medium text-neutral-500">
                  Sourcing Representative
                </span>
              </div>

              {/* Verified badge */}
              {seller.isVerified && (
                <div className="flex items-center gap-0.5 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[9px] font-bold text-red-700 dark:border-red-800/40 dark:bg-red-950/20 dark:text-red-400">
                  <ShieldCheck className="h-3 w-3 fill-red-500 text-white dark:text-red-950" />
                  <span>{t('verifiedSupplier')}</span>
                </div>
              )}

              <hr className="my-1 w-full border-neutral-100 dark:border-neutral-800" />

              {/* Cooperate name */}
              <h3 className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                {seller.displayName}
              </h3>

              {/* Stats column list */}
              <div className="mt-2 flex w-full flex-col gap-2 text-xs text-neutral-500">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Rating:</span>
                  <div className="flex items-center gap-0.5">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    <span className="font-bold text-neutral-700 dark:text-neutral-200">
                      {seller.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Response:</span>
                  <span className="font-medium text-neutral-700 dark:text-neutral-200">
                    {seller.responseRate}%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Experience:</span>
                  <span className="font-medium text-neutral-700 dark:text-neutral-200">
                    {seller.yearsActive} years
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <span className="text-neutral-500">Location:</span>
                  <span className="max-w-[120px] truncate text-right font-medium text-neutral-700 dark:text-neutral-200">
                    {seller.location}
                  </span>
                </div>
              </div>

              {/* CTAs */}
              <div className="mt-4 flex w-full flex-col gap-2">
                <button
                  type="button"
                  onClick={handleSidebarInquiry}
                  className="bg-brand text-brand-foreground focus:ring-brand flex w-full items-center justify-center gap-1.5 rounded-md py-2.5 text-xs font-semibold transition-opacity hover:opacity-90 focus:ring-1 focus:outline-none"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{t('sendInquiry')}</span>
                </button>
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-1.5 rounded-md border border-neutral-300 py-2.5 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 focus:outline-none dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-neutral-500" />
                  <span>{t('contactNow')}</span>
                </button>
              </div>

              {/* Success Toast / Notification */}
              {inquiryStatus === 'success' && (
                <p className="mt-1 text-[10px] font-semibold text-green-600" role="alert">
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
