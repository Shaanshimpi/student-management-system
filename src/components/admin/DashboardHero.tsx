 'use client'
import { useEffect, useState } from 'react'

type BrandingGlobal = {
  siteTitle?: string
  welcomeMessage?: string
  primaryColor?: string
  secondaryColor?: string
  tagline?: string
}

type PortalSettingsGlobal = {
  dashboardMessage?: string
}

export const DashboardHero = () => {
  const [branding, setBranding] = useState<BrandingGlobal>()
  const [portalSettings, setPortalSettings] = useState<PortalSettingsGlobal>()

  useEffect(() => {
    const abortController = new AbortController()

    const parseGlobal = (input: unknown, slug: string) => {
      if (typeof input === 'object' && input !== null) {
        const record = input as Record<string, unknown>
        if (record.doc && typeof record.doc === 'object') {
          return record.doc as Record<string, unknown>
        }
        if (record[slug] && typeof record[slug] === 'object') {
          return record[slug] as Record<string, unknown>
        }
        return record
      }
      return undefined
    }

    const fetchGlobals = async () => {
      try {
        const [brandingRes, portalRes] = await Promise.all([
          fetch('/api/globals/branding', { signal: abortController.signal }).then((res) => res.json()),
          fetch('/api/globals/portal-settings', { signal: abortController.signal }).then((res) => res.json()),
        ])

        setBranding(parseGlobal(brandingRes, 'branding') as BrandingGlobal)
        setPortalSettings(parseGlobal(portalRes, 'portal-settings') as PortalSettingsGlobal)
      } catch (error) {
        if (!(error instanceof DOMException)) {
          // eslint-disable-next-line no-console
          console.error('Failed to load dashboard globals', error)
        }
      }
    }

    void fetchGlobals()

    return () => {
      abortController.abort()
    }
  }, [])

  const primaryColor = branding?.primaryColor ?? '#0E5CAD'
  const accentColor = branding?.secondaryColor ?? '#FDBA4D'

  return (
    <section
      style={{
        borderRadius: '1rem',
        padding: '1.75rem',
        background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`,
        color: '#fff',
        marginBottom: '2rem',
      }}
    >
      <p style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '0.5rem' }}>
        {branding?.tagline ?? 'Student Success Dashboard'}
      </p>
      <h1 style={{ fontSize: '2rem', margin: 0 }}>
        {branding?.siteTitle ?? 'Codehub Student Hub'}
      </h1>
      <p style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>
        {portalSettings?.dashboardMessage ??
          branding?.welcomeMessage ??
          'Monitor attendance, academics, and campus engagement in one place.'}
      </p>
    </section>
  )
}

