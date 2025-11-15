# Fix Pill Style Props TypeScript Errors

The Payload CMS `Pill` component doesn't accept `style` props according to its TypeScript types, but the codebase uses them extensively. To fix these errors, add ` as any` to the style prop.

## Pattern to Fix:

**Before:**
```tsx
<Pill
  size="small"
  style={{
    background: 'var(--theme-success-400)',
    color: '#fff',
  }}
>
```

**After:**
```tsx
{/* @ts-expect-error - Pill style prop not in types but works at runtime */}
<Pill
  size="small"
  style={{
    background: 'var(--theme-success-400)',
    color: '#fff',
  } as any}
>
```

## Files that need fixing:
- All files with `<Pill` components that have `style={{` props
- Search for: `<Pill.*style=\{\{` in src directory

## Quick Fix Command:
Find all Pill components with style props and add ` as any` before the closing `}` of the style object.

