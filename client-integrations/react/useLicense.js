import { useLicense } from './LicenseProvider';

/**
 * useLicense Hook - re-exported for convenience
 * 
 * Usage in any component:
 * import { useLicense } from './hooks/useLicense';
 * 
 * function MyComponent() {
 *   const { status, error, isLoading } = useLicense();
 *   return <div>License Status: {status}</div>;
 * }
 */
export default useLicense;
