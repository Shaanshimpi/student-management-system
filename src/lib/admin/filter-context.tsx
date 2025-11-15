import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type PropsWithChildren,
} from 'react'

type DateRange = {
  start?: string
  end?: string
}

export type AdminFilterState = {
  instituteId?: number | null
  branchId?: number | null
  batchId?: number | null
  classGroupId?: number | null
  trackId?: number | null
  dateRange?: DateRange
}

type Action =
  | { type: 'set'; payload: Partial<AdminFilterState> }
  | { type: 'reset'; payload?: AdminFilterState }

const STORAGE_KEY = 'codehub_admin_filters_v1'

const initialState: AdminFilterState = {
  instituteId: null,
  branchId: null,
  batchId: null,
  classGroupId: null,
  trackId: null,
  dateRange: undefined,
}

const reducer = (state: AdminFilterState, action: Action): AdminFilterState => {
  switch (action.type) {
    case 'set':
      return { ...state, ...action.payload }
    case 'reset':
      return action.payload ?? initialState
    default:
      return state
  }
}

type AdminFilterContextValue = {
  state: AdminFilterState
  setFilters: (value: Partial<AdminFilterState>) => void
  resetFilters: (value?: AdminFilterState) => void
}

const AdminFilterContext = createContext<AdminFilterContextValue | undefined>(undefined)

const readPersistedState = (): AdminFilterState => {
  if (typeof window === 'undefined') return initialState
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    return { ...initialState, ...JSON.parse(raw) }
  } catch {
    return initialState
  }
}

const persistState = (state: AdminFilterState) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota or security errors
  }
}

export const AdminFilterProvider = ({ children }: PropsWithChildren) => {
  const [state, dispatch] = useReducer(reducer, initialState, readPersistedState)

  useEffect(() => {
    persistState(state)
  }, [state])

  const setFilters = useCallback((value: Partial<AdminFilterState>) => {
    dispatch({ type: 'set', payload: value })
  }, [])

  const resetFilters = useCallback((value?: AdminFilterState) => {
    dispatch({ type: 'reset', payload: value })
  }, [])

  const value = useMemo<AdminFilterContextValue>(
    () => ({
      state,
      setFilters,
      resetFilters,
    }),
    [resetFilters, setFilters, state],
  )

  return <AdminFilterContext.Provider value={value}>{children}</AdminFilterContext.Provider>
}

export const useAdminFilters = (): AdminFilterContextValue => {
  const ctx = useContext(AdminFilterContext)
  if (!ctx) {
    throw new Error('useAdminFilters must be used within an AdminFilterProvider')
  }
  return ctx
}

