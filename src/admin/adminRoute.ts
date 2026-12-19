const rawEnvAdminPath = (import.meta.env.VITE_ADMIN_PATH || '').trim();
const normalizedAdminPath = rawEnvAdminPath
  ? `/${rawEnvAdminPath.replace(/^\/+|\/+$/g, '')}`
  : '/gvk-portal-9x4m2k';

export const ADMIN_BASE_PATH =
  normalizedAdminPath === '/' || normalizedAdminPath === '/admin'
    ? '/gvk-portal-9x4m2k'
    : normalizedAdminPath;

export function isAdminRoutePath(rawPathname: string): boolean {
  const cleanPath = (rawPathname || '/').replace(/\/+$/, '') || '/';
  return cleanPath === ADMIN_BASE_PATH || cleanPath.startsWith(`${ADMIN_BASE_PATH}/`);
}
