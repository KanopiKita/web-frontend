import classNames from 'classnames'

/**
 * Merge conditional class names.
 * Kept in one place so components do not import `classnames` directly.
 */
export function cn(...inputs: Parameters<typeof classNames>): string {
  return classNames(...inputs)
}
