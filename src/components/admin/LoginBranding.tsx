'use client'
import { useEffect, useState } from 'react'

type BrandingGlobal = {
  logo?: {
    url?: string
    filename?: string
  }
  loginIllustration?: {
    url?: string
    filename?: string
  }
  tagline?: string
  welcomeMessage?: string
}

export const LoginBranding = () => {
  const [branding, setBranding] = useState<BrandingGlobal>()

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

    const fetchBranding = async () => {
      try {
        const response = await fetch('/api/globals/branding', { signal: abortController.signal })
        const data = await response.json()
        setBranding(parseGlobal(data, 'branding') as BrandingGlobal)
      } catch (error) {
        if (!(error instanceof DOMException)) {
          // eslint-disable-next-line no-console
          console.error('Failed to load login branding', error)
        }
      }
    }

    void fetchBranding()

    return () => {
      abortController.abort()
    }
  }, [])

  return (
    <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
      {branding?.logo?.url && (
        <img
          src={branding.logo.url}
          alt={branding.logo.filename ?? 'Platform logo'}
          style={{ maxWidth: '200px', marginBottom: '1rem' }}
        />
      )}
      <h2 style={{ marginBottom: '0.5rem' }}>{branding?.tagline ?? 'Welcome to Codehub Student Hub'}</h2>
      <p style={{ color: '#4a4a4a', margin: 0 }}>
        {branding?.welcomeMessage ?? 'Sign in to manage campuses, students, and daily operations.'}
      </p>
      {branding?.loginIllustration?.url && (
        <img
          src={branding.loginIllustration.url}
          alt={branding.loginIllustration.filename ?? 'Login illustration'}
          style={{ marginTop: '1.5rem', maxWidth: '80%', borderRadius: '0.75rem' }}
        />
      )}
    </div>
  )
}

