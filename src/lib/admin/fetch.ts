import { useCallback, useEffect, useRef } from 'react'

type Fetcher = <TResponse = unknown>(
  input: RequestInfo | URL,
  init?: RequestInit & { parseJson?: boolean },
) => Promise<TResponse>

type CreateFetcherOptions = {
  baseUrl?: string
  defaultHeaders?: HeadersInit
  credentials?: RequestCredentials
}

const mergeHeaders = (base: HeadersInit = {}, next?: HeadersInit): Headers => {
  const headers = new Headers(base)
  if (next) {
    new Headers(next).forEach((value, key) => {
      if (value === undefined || value === null) return
      headers.set(key, value)
    })
  }
  return headers
}

export const createAdminFetcher = ({
  baseUrl = '',
  defaultHeaders,
  credentials = 'include',
}: CreateFetcherOptions = {}): Fetcher => {
  const resolvedBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl

  return async <TResponse>(
    input: RequestInfo | URL,
    init: RequestInit & { parseJson?: boolean } = {},
  ): Promise<TResponse> => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : String(input)
    const target = url.startsWith('http') || resolvedBase === '' ? url : `${resolvedBase}${url}`

    const headers = mergeHeaders(defaultHeaders, init.headers)
    const requestInit: RequestInit = {
      ...init,
      credentials: init.credentials ?? credentials,
      headers,
    }

    console.log('[AdminFetch] Making request:', { target, method: init.method || 'GET', headers: Object.fromEntries(headers.entries()) })

    const response = await fetch(target, requestInit)
    
    console.log('[AdminFetch] Response:', { status: response.status, statusText: response.statusText, ok: response.ok, url: response.url })

    if (!response.ok) {
      const errorBody = await response.text().catch(() => undefined)
      const error = new Error(
        `Request failed with status ${response.status}${errorBody ? `: ${errorBody}` : ''}`,
      )
      throw error
    }

    if (init.method === 'HEAD' || response.status === 204) {
      return undefined as TResponse
    }

    const shouldParseJson = init.parseJson ?? headers.get('accept')?.includes('application/json')

    if (shouldParseJson) {
      return (await response.json()) as TResponse
    }

    return response as unknown as TResponse
  }
}

type UseAdminFetchOptions = CreateFetcherOptions & {
  signal?: AbortSignal
}

export const useAdminFetch = ({
  baseUrl,
  defaultHeaders,
  credentials,
  signal,
}: UseAdminFetchOptions = {}): Fetcher => {
  const abortControllerRef = useRef<AbortController | undefined>(undefined)

  useEffect(
    () => () => {
      abortControllerRef.current?.abort()
    },
    [],
  )

  return useCallback(
    async <TResponse>(
      input: RequestInfo | URL,
      init: RequestInit & { parseJson?: boolean } = {},
    ): Promise<TResponse> => {
      // Create new controller for this request
      const controller = new AbortController()
      const previousController = abortControllerRef.current
      abortControllerRef.current = controller

      // Abort previous request if it exists (only when starting a new one)
      if (previousController && previousController !== controller) {
        previousController.abort()
      }

      const fetcher = createAdminFetcher({ baseUrl, defaultHeaders, credentials })

      const mergedInit: RequestInit & { parseJson?: boolean } = {
        ...init,
        signal: signal ?? init.signal ?? controller.signal,
      }

      try {
        return await fetcher<TResponse>(input, mergedInit)
      } catch (err) {
        // If this request was aborted, it's expected (component unmounted or new request)
        // fetch throws DOMException with name 'AbortError' when aborted
        if (err && typeof err === 'object' && 'name' in err && err.name === 'AbortError') {
          // Check if the abort was from this request's controller or a previous one
          const wasAborted = controller.signal.aborted
          const isCurrentController = abortControllerRef.current === controller
          
          // If this request was aborted (either by unmount or new request), 
          // create a silent abort error that components can check for
          const abortError = new Error('Request aborted')
          abortError.name = 'AbortError'
          // Add a property to indicate this is an expected abort
          ;(abortError as any).isExpected = true
          throw abortError
        }
        // Re-throw all other errors
        throw err
      } finally {
        // Only clear if this is still the current controller
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = undefined as any
        }
      }
    },
    [baseUrl, credentials, defaultHeaders, signal],
  )
}

