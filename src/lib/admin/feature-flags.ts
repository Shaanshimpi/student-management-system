/**
 * Feature Flags for Custom Views
 * 
 * Controls which custom views are enabled for which users/institutes.
 * Default: all views enabled. Can be restricted per role, institute, or user.
 */

export type CustomViewId =
  | 'student-360-view'
  | 'session-calendar-view'
  | 'class-group-board-view'
  | 'enrollment-pipeline-view'
  | 'attendance-heatmap-view'
  | 'leave-request-workflow-view'
  | 'mentor-roster-view'
  | 'invoice-ledger-view'
  | 'fee-plan-composer-view'
  | 'finance-snapshot-view'
  | 'announcement-studio-view'
  | 'event-planner-view'
  | 'notification-run-log-view'
  | 'support-desk-view'
  | 'metrics-explorer-view'

export type FeatureFlagConfig = {
  enabled?: boolean
  roles?: string[]
  institutes?: number[]
  users?: string[]
}

// Default: all views enabled
const defaultFlags: Record<CustomViewId, FeatureFlagConfig> = {
  'student-360-view': { enabled: true },
  'session-calendar-view': { enabled: true },
  'class-group-board-view': { enabled: true },
  'enrollment-pipeline-view': { enabled: true },
  'attendance-heatmap-view': { enabled: true },
  'leave-request-workflow-view': { enabled: true },
  'mentor-roster-view': { enabled: true },
  'invoice-ledger-view': { enabled: true },
  'fee-plan-composer-view': { enabled: true },
  'finance-snapshot-view': { enabled: true },
  'announcement-studio-view': { enabled: true },
  'event-planner-view': { enabled: true },
  'notification-run-log-view': { enabled: true },
  'support-desk-view': { enabled: true },
  'metrics-explorer-view': { enabled: true },
}

// Override with environment variables if needed
const getEnvFlags = (): Partial<Record<CustomViewId, FeatureFlagConfig>> => {
  if (typeof window === 'undefined') return {}
  
  try {
    const envFlags = process.env.NEXT_PUBLIC_FEATURE_FLAGS
    if (envFlags) {
      return JSON.parse(envFlags)
    }
  } catch {
    // Ignore parse errors
  }
  
  return {}
}

const envFlags = getEnvFlags()
const featureFlags = { ...defaultFlags, ...envFlags }

export type UseFeatureFlagOptions = {
  instituteId?: number | null
  userRole?: string
  userId?: string
}

/**
 * Check if a feature flag is enabled for the current context
 * Note: This is a utility function, not a React hook. Use in components with useMemo if needed.
 */
export const checkFeatureFlag = (
  viewId: CustomViewId,
  options: UseFeatureFlagOptions = {},
): boolean => {
  const config = featureFlags[viewId] || { enabled: true }

  // If explicitly disabled, return false
  if (config.enabled === false) {
    return false
  }

  // If no restrictions, return enabled state (default true)
  if (!config.roles && !config.institutes && !config.users) {
    return config.enabled !== false && config.enabled !== undefined ? config.enabled : true
  }

  // Check role restriction
  if (config.roles && options.userRole) {
    if (!config.roles.includes(options.userRole)) {
      return false
    }
  }

  // Check institute restriction
  if (config.institutes && options.instituteId) {
    if (!config.institutes.includes(options.instituteId)) {
      return false
    }
  }

  // Check user restriction
  if (config.users && options.userId) {
    if (!config.users.includes(options.userId)) {
      return false
    }
  }

  // If restrictions exist but none match, default to enabled
  return config.enabled !== false && config.enabled !== undefined ? config.enabled : true
}

/**
 * React hook version for use in components
 */
export const useFeatureFlag = (
  viewId: CustomViewId,
  options: UseFeatureFlagOptions = {},
): boolean => {
  // In a real implementation, you might want to use useState/useEffect
  // to react to changes in user context. For now, this is a simple wrapper.
  return checkFeatureFlag(viewId, options)
}

/**
 * Get all enabled views for a context
 */
export const getEnabledViews = (options: UseFeatureFlagOptions = {}): CustomViewId[] => {
  return (Object.keys(featureFlags) as CustomViewId[]).filter((viewId) =>
    checkFeatureFlag(viewId, options),
  )
}

/**
 * Check if any custom views are enabled (for conditional rendering)
 */
export const areCustomViewsEnabled = (options: UseFeatureFlagOptions = {}): boolean => {
  return getEnabledViews(options).length > 0
}

