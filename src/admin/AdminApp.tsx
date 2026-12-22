import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  CalendarDays,
  MessageSquare,
  Users,
  BarChart3,
  ClipboardList,
  Settings,
  LogOut,
  Menu,
  X,
  RefreshCw,
  ArrowLeft,
  Download,
} from 'lucide-react';
import { useAdminPwaInstall } from './adminPwa';
import {
  ADMIN_SYNC_CHANNEL,
  ADMIN_SYNC_STORAGE_KEY,
  adminFetch,
  clearAdminCache,
  consumeInitialAdminSession,
  getCachedAdminData,
  hasActiveAdminMutation,
  prefetchAdminWorkspace,
  setAdminCsrfToken,
  setCachedAdminData,
  setOnUnauthorizedHandler,
} from './api';
import { ADMIN_BASE_PATH } from './adminRoute';
import AdminLogin from './AdminLogin';
import OverviewSection from './components/OverviewSection';
import BookingsSection from './components/BookingsSection';
import AvailabilitySection from './components/AvailabilitySection';
import EnquiriesSection from './components/EnquiriesSection';
import CustomersSection from './components/CustomersSection';
import ReportsSection from './components/ReportsSection';
import ActivityLogSection from './components/ActivityLogSection';
import SettingsSection from './components/SettingsSection';
import type {
  AdminNavigationTarget,
  AdminTab,
  AdminUser,
  AvailabilityFilterPreset,
  BookingsFilterPreset,
  BookingStatus,
  EnquiriesFilterPreset,
  EnquiryStatus,
  OverviewPayload,
} from './types';

const VALID_TABS: AdminTab[] = [
  'overview',
  'bookings',
  'availability',
  'enquiries',
  'customers',
  'reports',
  'activity',
  'settings',
];

function buildAdminUrl(target: AdminNavigationTarget): string {
  if (target.tab === 'overview') return ADMIN_BASE_PATH;
  const params = new URLSearchParams();
  params.set('section', target.tab);
  if (target.tab === 'bookings' && target.bookingFilter) {
    if (target.bookingFilter.status && target.bookingFilter.status !== 'ALL') {
      params.set('bookingStatus', target.bookingFilter.status);
    }
    if (target.bookingFilter.upcoming) params.set('upcoming', '1');
    if (target.bookingFilter.fromDate) params.set('fromDate', target.bookingFilter.fromDate);
    if (target.bookingFilter.toDate) params.set('toDate', target.bookingFilter.toDate);
    if (target.bookingFilter.sort && target.bookingFilter.sort !== 'created_desc') {
      params.set('sort', target.bookingFilter.sort);
    }
    if (target.bookingFilter.bookingRef) {
      params.set('bookingRef', target.bookingFilter.bookingRef);
    }
  }
  if (target.tab === 'enquiries' && target.enquiryFilter) {
    if (target.enquiryFilter.status && target.enquiryFilter.status !== 'ALL') {
      params.set('enquiryStatus', target.enquiryFilter.status);
    }
    if (target.enquiryFilter.enquiryRef) {
      params.set('enquiryRef', target.enquiryFilter.enquiryRef);
    }
  }
  if (target.tab === 'availability' && target.availabilityFilter) {
    if (target.availabilityFilter.focusUnavailable) params.set('focusUnavailable', '1');
    if (target.availabilityFilter.dateKey) params.set('dateKey', target.availabilityFilter.dateKey);
  }
  if (target.tab === 'customers' && target.customerFilter?.customerId) {
    params.set('customerId', target.customerFilter.customerId);
  }
  return `${ADMIN_BASE_PATH}?${params.toString()}`;
}

function readTargetFromUrl(): AdminNavigationTarget {
  const params = new URLSearchParams(window.location.search);
  const rawTab = (params.get('section') || 'overview') as AdminTab;
  const tab: AdminTab = VALID_TABS.includes(rawTab) ? rawTab : 'overview';

  if (tab === 'bookings') {
    const bookingStatus = params.get('bookingStatus') as BookingStatus | null;
    const upcoming = params.get('upcoming') === '1';
    const fromDate = params.get('fromDate') || undefined;
    const toDate = params.get('toDate') || undefined;
    const sort = params.get('sort') || (upcoming ? 'date_asc' : 'created_desc');
    const bookingRef = params.get('bookingRef') || undefined;
    return {
      tab: 'bookings',
      bookingFilter: {
        status: bookingStatus || 'ALL',
        upcoming,
        fromDate,
        toDate,
        sort,
        bookingRef,
      },
    };
  }
  if (tab === 'enquiries') {
    const enquiryStatus = params.get('enquiryStatus') as EnquiryStatus | null;
    const enquiryRef = params.get('enquiryRef') || undefined;
    return {
      tab: 'enquiries',
      enquiryFilter: {
        status: enquiryStatus || 'ALL',
        enquiryRef,
      },
    };
  }
  if (tab === 'availability') {
    return {
      tab: 'availability',
      availabilityFilter: {
        focusUnavailable: params.get('focusUnavailable') === '1',
        dateKey: params.get('dateKey') || undefined,
      },
    };
  }
  if (tab === 'customers') {
    const customerId = params.get('customerId') || undefined;
    return {
      tab: 'customers',
      customerFilter: customerId ? { customerId } : undefined,
    };
  }
  return { tab };
}

const GVK_LOGO_COLOR =
  'https://ik.imagekit.io/shiva789/Resorts_website/assets/gvk-resorts-logo-color.png?updatedAt=1796280973663';

export default function AdminApp() {
  const [authChecked, setAuthChecked] = useState(false);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [sessionNotice, setSessionNotice] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const activeTabRef = useRef<AdminTab>('overview');
  const historySeededRef = useRef(false);
  const requestKeyRef = useRef(1);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overviewData, setOverviewData] = useState<OverviewPayload | null>(() =>
    getCachedAdminData<OverviewPayload & { ok: boolean }>('/api/admin/overview')
  );
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const { canInstall, promptInstall } = useAdminPwaInstall();
  const [newEnquiryCount, setNewEnquiryCount] = useState(0);
  const [enquiryRefreshTrigger, setEnquiryRefreshTrigger] = useState(0);
  const [targetBookingRef, setTargetBookingRef] = useState('');
  const [targetCustomerId, setTargetCustomerId] = useState('');
  const [targetEnquiryRef, setTargetEnquiryRef] = useState('');
  const [bookingReturnTarget, setBookingReturnTarget] = useState<AdminNavigationTarget | null>(null);
  const pushedBookingDrilldownRef = useRef(false);
  const [bookingFilterPreset, setBookingFilterPreset] = useState<BookingsFilterPreset>({
    status: 'ALL',
    upcoming: false,
    sort: 'created_desc',
    requestKey: 0,
  });
  const [enquiryFilterPreset, setEnquiryFilterPreset] = useState<EnquiriesFilterPreset>({
    status: 'ALL',
    requestKey: 0,
  });
  const [availabilityFilterPreset, setAvailabilityFilterPreset] =
    useState<AvailabilityFilterPreset>({ requestKey: 0 });

  const applyTargetState = useCallback((target: AdminNavigationTarget) => {
    const reqKey = ++requestKeyRef.current;
    activeTabRef.current = target.tab;
    setActiveTab(target.tab);
    setMobileMenuOpen(false);

    if (target.tab === 'bookings') {
      setBookingFilterPreset({
        status: target.bookingFilter?.status || 'ALL',
        upcoming: Boolean(target.bookingFilter?.upcoming),
        fromDate: target.bookingFilter?.fromDate,
        toDate: target.bookingFilter?.toDate,
        sort: target.bookingFilter?.sort || (target.bookingFilter?.upcoming ? 'date_asc' : 'created_desc'),
        requestKey: reqKey,
      });
      setTargetBookingRef(target.bookingFilter?.bookingRef || '');
    } else if (target.tab === 'enquiries') {
      setEnquiryFilterPreset({
        status: target.enquiryFilter?.status || 'ALL',
        enquiryRef: target.enquiryFilter?.enquiryRef,
        requestKey: reqKey,
      });
      setTargetEnquiryRef(target.enquiryFilter?.enquiryRef || '');
    } else if (target.tab === 'availability') {
      setAvailabilityFilterPreset({
        focusUnavailable: Boolean(target.availabilityFilter?.focusUnavailable),
        dateKey: target.availabilityFilter?.dateKey,
        requestKey: reqKey,
      });
    } else if (target.tab === 'customers') {
      setTargetCustomerId(target.customerFilter?.customerId || '');
    }
    if (target.tab !== 'bookings') {
      setBookingReturnTarget(null);
      pushedBookingDrilldownRef.current = false;
    }
  }, []);

  const openBookingWithReturnTarget = useCallback(
    (ref: string, returnTarget: AdminNavigationTarget) => {
      window.history.replaceState(
        { gvkAdmin: true, target: returnTarget },
        '',
        buildAdminUrl(returnTarget)
      );
      const bookingsTarget: AdminNavigationTarget = {
        tab: 'bookings',
        bookingFilter: { status: 'ALL', upcoming: false, bookingRef: ref },
      };
      applyTargetState(bookingsTarget);
      setBookingReturnTarget(returnTarget);
      pushedBookingDrilldownRef.current = true;
      window.history.pushState(
        { gvkAdmin: true, target: bookingsTarget },
        '',
        buildAdminUrl(bookingsTarget)
      );
    },
    [applyTargetState]
  );

  const navigateTo = useCallback(
    (target: AdminNavigationTarget) => {
      const prevTab = activeTabRef.current;
      applyTargetState(target);
      const url = buildAdminUrl(target);
      const state = { gvkAdmin: true, target };

      if (target.tab === 'overview') {
        if (prevTab !== 'overview') {
          window.history.pushState(state, '', ADMIN_BASE_PATH);
        } else {
          window.history.replaceState(state, '', ADMIN_BASE_PATH);
        }
      } else if (prevTab !== target.tab) {
        window.history.pushState(state, '', url);
      } else {
        window.history.replaceState(state, '', url);
      }
    },
    [applyTargetState]
  );

  useEffect(() => {
    if (!admin) {
      historySeededRef.current = false;
      return;
    }

    if (!historySeededRef.current) {
      historySeededRef.current = true;
      const initialTarget = readTargetFromUrl();
      window.history.replaceState(
        { gvkAdmin: true, isRootGuard: true, target: { tab: 'overview' } },
        '',
        ADMIN_BASE_PATH
      );
      window.history.pushState(
        { gvkAdmin: true, target: { tab: 'overview' } },
        '',
        ADMIN_BASE_PATH
      );
      if (initialTarget.tab !== 'overview') {
        window.history.pushState(
          { gvkAdmin: true, target: initialTarget },
          '',
          buildAdminUrl(initialTarget)
        );
      }
      applyTargetState(initialTarget);
    }

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as {
        gvkAdmin?: boolean;
        isRootGuard?: boolean;
        target?: AdminNavigationTarget;
      } | null;

      if (!state?.gvkAdmin || state.isRootGuard) {
        window.history.pushState(
          { gvkAdmin: true, target: { tab: 'overview' } },
          '',
          ADMIN_BASE_PATH
        );
        applyTargetState({ tab: 'overview' });
        return;
      }

      applyTargetState(state.target || { tab: 'overview' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [admin, applyTargetState]);

  useEffect(() => {
    setOnUnauthorizedHandler(() => {
      setAdmin(null);
      setOverviewData(null);
      setSessionNotice('Your session expired. Please sign in again.');
    });
  }, []);

  useEffect(() => {
    let active = true;
    consumeInitialAdminSession()
      .then((res) => {
        if (active && res?.authenticated && res.admin) {
          if (res.csrfToken) setAdminCsrfToken(res.csrfToken);
          if (res.overview) {
            setCachedAdminData('/api/admin/overview', res.overview);
            setOverviewData(res.overview);
            setNewEnquiryCount(res.overview.stats?.newEnquiries || 0);
          }
          setAdmin(res.admin);
        }
      })
      .catch(() => {
        if (active) setAdmin(null);
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const lastSyncStampRef = useRef('');
  const syncCheckInFlightRef = useRef(false);

  const fetchOverview = useCallback(async (silent = false) => {
    if (!admin) return;
    if (!silent) setOverviewLoading(true);
    try {
      const res = await adminFetch<OverviewPayload & { ok: boolean }>('/api/admin/overview');
      setOverviewData(res);
      setNewEnquiryCount(res.stats?.newEnquiries || 0);
    } catch {
      // Handled by 401 handler
    } finally {
      if (!silent) setOverviewLoading(false);
    }
  }, [admin]);

  const checkForLiveUpdates = useCallback(
    async ({ forceRefresh = false, skipSectionTrigger = false } = {}) => {
      if (!admin) return;
      if (!forceRefresh && document.visibilityState !== 'visible') return;
      if (syncCheckInFlightRef.current || hasActiveAdminMutation()) return;

      syncCheckInFlightRef.current = true;
      try {
        const res = await adminFetch<{ ok: boolean; stamp: string; newEnquiries: number }>(
          '/api/admin/sync-stamp'
        );
        if (typeof res.newEnquiries === 'number') {
          setNewEnquiryCount(res.newEnquiries);
        }
        const prevStamp = lastSyncStampRef.current;
        const nextStamp = res.stamp || '';
        const hasRemoteChanges = Boolean(prevStamp && nextStamp && prevStamp !== nextStamp);
        if (nextStamp) {
          lastSyncStampRef.current = nextStamp;
        }

        if (forceRefresh || hasRemoteChanges) {
          void fetchOverview(true);
          if (!skipSectionTrigger) {
            setEnquiryRefreshTrigger((n) => n + 1);
          }
          void prefetchAdminWorkspace();
        }
      } catch {
        // Fallback silently on transient network hiccups
      } finally {
        syncCheckInFlightRef.current = false;
      }
    },
    [admin, fetchOverview]
  );

  const handleLocalDataChanged = useCallback(() => {
    void fetchOverview(true);
    window.setTimeout(() => {
      void prefetchAdminWorkspace({ skipOverview: true });
      void checkForLiveUpdates({ skipSectionTrigger: true });
    }, 120);
  }, [fetchOverview, checkForLiveUpdates]);

  const handleManualRefresh = useCallback(async () => {
    if (!admin || isManualRefreshing) return;
    setIsManualRefreshing(true);
    const startedAt = Date.now();
    try {
      setEnquiryRefreshTrigger((n) => n + 1);
      await Promise.allSettled([
        fetchOverview(true),
        adminFetch<{ ok: boolean; stamp: string; newEnquiries: number }>(
          '/api/admin/sync-stamp'
        ).then((res) => {
          if (typeof res.newEnquiries === 'number') {
            setNewEnquiryCount(res.newEnquiries);
          }
          if (res.stamp) {
            lastSyncStampRef.current = res.stamp;
          }
        }),
        prefetchAdminWorkspace(),
      ]);
    } finally {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 500) {
        await new Promise((r) => window.setTimeout(r, 500 - elapsed));
      }
      setIsManualRefreshing(false);
    }
  }, [admin, isManualRefreshing, fetchOverview]);

  useEffect(() => {
    if (!admin) {
      lastSyncStampRef.current = '';
      return;
    }

    const cachedOverview =
      overviewData || getCachedAdminData<OverviewPayload & { ok: boolean }>('/api/admin/overview');
    if (cachedOverview) {
      if (!overviewData) {
        setOverviewData(cachedOverview);
      }
      setNewEnquiryCount(cachedOverview.stats?.newEnquiries || 0);
    } else {
      void fetchOverview(false);
    }

    // Let active tab render cleanly first, then warm secondary tabs and live-sync fingerprint
    const prefetchTimer = window.setTimeout(() => {
      void prefetchAdminWorkspace({ skipOverview: true });
    }, 250);
    const syncTimer = window.setTimeout(() => {
      void checkForLiveUpdates();
    }, 1200);

    return () => {
      window.clearTimeout(prefetchTimer);
      window.clearTimeout(syncTimer);
    };
  }, [admin, fetchOverview, checkForLiveUpdates]);

  useEffect(() => {
    if (!admin) return;

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkForLiveUpdates();
      }
    };
    const handleFocus = () => {
      void checkForLiveUpdates();
    };
    const handleOnline = () => {
      void checkForLiveUpdates({ forceRefresh: true });
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ADMIN_SYNC_STORAGE_KEY) {
        void checkForLiveUpdates({ forceRefresh: true });
      }
    };

    let channel: BroadcastChannel | null = null;
    try {
      if ('BroadcastChannel' in window) {
        channel = new BroadcastChannel(ADMIN_SYNC_CHANNEL);
        channel.onmessage = () => {
          void checkForLiveUpdates({ forceRefresh: true });
        };
      }
    } catch {
      channel = null;
    }

    const timer = window.setInterval(() => {
      void checkForLiveUpdates();
    }, 2500);

    window.addEventListener('focus', handleFocus);
    window.addEventListener('online', handleOnline);
    window.addEventListener('storage', handleStorage);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (channel) channel.close();
    };
  }, [admin, checkForLiveUpdates]);

  const handleLogout = async () => {
    try {
      await adminFetch('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // Clear local state regardless
    } finally {
      setAdminCsrfToken('');
      clearAdminCache();
      historySeededRef.current = false;
      window.history.replaceState(null, '', ADMIN_BASE_PATH);
      setAdmin(null);
      setOverviewData(null);
      setSessionNotice('You have signed out cleanly.');
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center font-['Inter',sans-serif] text-[#737373] text-[14px]">
        Verifying administrator session...
      </div>
    );
  }

  if (!admin) {
    return (
      <AdminLogin
        sessionNotice={sessionNotice}
        onLoginSuccess={(loggedInAdmin, preloadedOverview) => {
          setSessionNotice('');
          historySeededRef.current = false;
          if (preloadedOverview) {
            setOverviewData(preloadedOverview);
            setNewEnquiryCount(preloadedOverview.stats?.newEnquiries || 0);
          }
          setAdmin(loggedInAdmin);
        }}
      />
    );
  }

  const navItems: Array<{
    id: AdminTab;
    num: string;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    group: 'operations' | 'insights';
  }> = [
    { id: 'overview', num: '01', label: 'Overview', subtitle: 'Live metrics & upcoming stays', icon: LayoutDashboard, group: 'operations' },
    { id: 'bookings', num: '02', label: 'Bookings', subtitle: 'Manage reservations & payments', icon: CalendarCheck, group: 'operations' },
    { id: 'availability', num: '03', label: 'Availability Calendar', subtitle: 'Control resort-wide dates', icon: CalendarDays, group: 'operations' },
    { id: 'enquiries', num: '04', label: 'Enquiries', subtitle: 'Track and respond to leads', icon: MessageSquare, badge: newEnquiryCount, group: 'operations' },
    { id: 'customers', num: '05', label: 'Customers', subtitle: 'Guest profiles & history', icon: Users, group: 'insights' },
    { id: 'reports', num: '06', label: 'Reports', subtitle: 'Recorded revenue & CSV exports', icon: BarChart3, group: 'insights' },
    { id: 'activity', num: '07', label: 'Activity Log', subtitle: 'Immutable security audit trail', icon: ClipboardList, group: 'insights' },
    { id: 'settings', num: '08', label: 'Settings', subtitle: 'Security & property preferences', icon: Settings, group: 'insights' },
  ];

  const activeNavItem = navItems.find((n) => n.id === activeTab) || navItems[0];

  const renderNavGroup = (items: typeof navItems) =>
    items.map((item) => {
      const Icon = item.icon;
      const isActive = activeTab === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            if (item.id === 'bookings') {
              navigateTo({
                tab: 'bookings',
                bookingFilter: { status: 'ALL', upcoming: false, sort: 'created_desc' },
              });
            } else if (item.id === 'enquiries') {
              navigateTo({ tab: 'enquiries', enquiryFilter: { status: 'ALL' } });
            } else {
              navigateTo({ tab: item.id });
            }
          }}
          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-[13.5px] transition-all cursor-pointer text-left ${
            isActive
              ? 'bg-[#253775] text-[#FFFFFF] font-medium shadow-xs'
              : 'text-[#20242B] hover:bg-[#F5F5F5] font-normal'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Icon
              className={`size-4 shrink-0 ${
                isActive ? 'text-[#FFFFFF]' : 'text-[#737373]'
              }`}
            />
            <span className="truncate">{item.label}</span>
          </span>
          {typeof item.badge === 'number' && item.badge > 0 && (
            <span
              aria-label={`${item.badge} unread enquiries`}
              className={`px-2 py-0.5 text-[11px] font-semibold rounded-full shrink-0 ${
                isActive
                  ? 'bg-[#FFFFFF] text-[#253775]'
                  : 'bg-[#FFFBEB] text-[#D97706] border border-[#D97706]/30'
              }`}
            >
              {item.badge}
            </span>
          )}
        </button>
      );
    });

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FFFFFF] border-r border-[#E5E5E5] text-[#20242B]">
      {/* Brand Lockup */}
      <div className="px-5 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <img src={GVK_LOGO_COLOR} alt="GVK Resorts" className="h-8 w-auto object-contain" />
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-[#737373] hover:text-[#20242B] rounded-lg hover:bg-[#F5F5F5] cursor-pointer"
          aria-label="Close navigation drawer"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Admin Navigation" className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        <div>
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
            Operations
          </p>
          <div className="space-y-1">
            {renderNavGroup(navItems.filter((i) => i.group === 'operations'))}
          </div>
        </div>

        <div>
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
            Insights & System
          </p>
          <div className="space-y-1">
            {renderNavGroup(navItems.filter((i) => i.group === 'insights'))}
          </div>
        </div>
      </nav>

      {/* Admin Identity Card + Logout */}
      <div className="p-3 border-t border-[#E5E5E5] space-y-2">
        <div className="px-3 py-2.5 rounded-lg bg-[#F5F5F5] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#253775] text-[#FFFFFF] flex items-center justify-center text-[12px] font-semibold shrink-0">
            {admin.username.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-[#20242B] truncate">{admin.username}</div>
            <div className="text-[11px] text-[#737373] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
              <span>Administrator</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium text-[#20242B] hover:bg-[#FFF5F5] hover:text-[#FF0008] transition-colors cursor-pointer"
        >
          <LogOut className="size-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#20242B] font-['Inter',sans-serif] flex overflow-x-clip">
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[268px] h-full shadow-xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col bg-[#FFFFFF]">
        <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E5E5E5] px-4 sm:px-7 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#E5E5E5] text-[#20242B] hover:bg-[#F5F5F5] cursor-pointer shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="size-4" />
            </button>
            {activeTab !== 'overview' && (
              <button
                type="button"
                onClick={() => navigateTo({ tab: 'overview' })}
                className="h-9 inline-flex items-center gap-1.5 px-2.5 sm:px-3 rounded-lg border border-[#E5E5E5] hover:border-[#253775] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#253775] text-[12.5px] sm:text-[13px] font-medium cursor-pointer transition-colors shrink-0"
                title="Back to Overview"
                aria-label="Back to Overview"
              >
                <ArrowLeft className="size-3.5" />
                <span>Overview</span>
              </button>
            )}
            <div className="min-w-0">
              <h1 className="text-[24px] leading-[1.2] font-semibold tracking-[-0.02em] text-[#20242B] truncate">
                {activeNavItem.label}
              </h1>
              <p className="text-[13px] text-[#737373] truncate">{activeNavItem.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {newEnquiryCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  navigateTo({ tab: 'enquiries', enquiryFilter: { status: 'New' } })
                }
                className="hidden sm:inline-flex h-9 items-center gap-1.5 px-3 rounded-full bg-[#FFFFFF] border border-[#D97706]/40 hover:border-[#D97706] text-[#D97706] text-[13px] font-medium cursor-pointer transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-[#D97706]" />
                <span>{newEnquiryCount} New Enquiries</span>
              </button>
            )}

            <span className="hidden xl:inline-flex h-9 items-center gap-1.5 px-3 rounded-full bg-[#F5F5F5] text-[#737373] text-[12px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
              Asia/Kolkata (IST)
            </span>

            {canInstall && (
              <button
                type="button"
                onClick={() => {
                  void promptInstall();
                }}
                className="h-9 inline-flex items-center gap-1.5 px-3 bg-[#253775] hover:bg-[#1D2B5C] text-[#FFFFFF] rounded-lg text-[13px] font-medium cursor-pointer transition-colors shrink-0"
                title="Install GVK Resorts Admin app"
                aria-label="Install GVK Resorts Admin app"
              >
                <Download className="size-3.5" />
                <span>Install App</span>
              </button>
            )}

            <button
              type="button"
              disabled={isManualRefreshing}
              onClick={() => {
                void handleManualRefresh();
              }}
              className="h-9 inline-flex items-center gap-1.5 px-3 border border-[#E5E5E5] hover:border-[#253775] disabled:opacity-75 bg-[#FFFFFF] hover:bg-[#F5F5F5] rounded-lg text-[#20242B] text-[13px] font-medium cursor-pointer transition-colors"
              title="Refresh data"
              aria-label="Refresh dashboard data"
            >
              <RefreshCw
                className={`size-3.5 text-[#253775] ${
                  isManualRefreshing || overviewLoading ? 'animate-spin' : ''
                }`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-[1440px] w-full mx-auto bg-[#FFFFFF]">
          {activeTab === 'overview' && (
            <OverviewSection
              data={overviewData}
              loading={overviewLoading}
              onNavigate={(target) => {
                if (target.tab === 'bookings' && target.bookingFilter?.bookingRef) {
                  openBookingWithReturnTarget(target.bookingFilter.bookingRef, { tab: 'overview' });
                  return;
                }
                navigateTo(target);
              }}
            />
          )}

          {activeTab === 'bookings' && (
            <BookingsSection
              initialBookingRef={targetBookingRef}
              onClearInitialBookingRef={() => setTargetBookingRef('')}
              onCloseInitialBookingModal={() => {
                if (pushedBookingDrilldownRef.current && bookingReturnTarget) {
                  pushedBookingDrilldownRef.current = false;
                  setBookingReturnTarget(null);
                  window.history.back();
                  return;
                }
                if (bookingReturnTarget) {
                  const ret = bookingReturnTarget;
                  setBookingReturnTarget(null);
                  navigateTo(ret);
                }
              }}
              onDataChanged={handleLocalDataChanged}
              refreshTrigger={enquiryRefreshTrigger}
              filterPreset={bookingFilterPreset}
            />
          )}

          {activeTab === 'availability' && (
            <AvailabilitySection
              onOpenBookingRef={(ref, dateKey) =>
                openBookingWithReturnTarget(ref, {
                  tab: 'availability',
                  availabilityFilter: dateKey ? { dateKey } : undefined,
                })
              }
              onDataChanged={handleLocalDataChanged}
              refreshTrigger={enquiryRefreshTrigger}
              filterPreset={availabilityFilterPreset}
            />
          )}

          {activeTab === 'enquiries' && (
            <EnquiriesSection
              initialEnquiryRef={targetEnquiryRef}
              onClearInitialEnquiryRef={() => setTargetEnquiryRef('')}
              onNewCountChange={setNewEnquiryCount}
              onDataChanged={handleLocalDataChanged}
              refreshTrigger={enquiryRefreshTrigger}
              filterPreset={enquiryFilterPreset}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersSection
              initialCustomerId={targetCustomerId}
              onClearInitialCustomerId={() => setTargetCustomerId('')}
              refreshTrigger={enquiryRefreshTrigger}
              onOpenBookingRef={(ref, fromCustomerId) => {
                if (fromCustomerId) {
                  openBookingWithReturnTarget(ref, {
                    tab: 'customers',
                    customerFilter: { customerId: fromCustomerId },
                  });
                } else {
                  navigateTo({
                    tab: 'bookings',
                    bookingFilter: { status: 'ALL', upcoming: false, bookingRef: ref },
                  });
                }
              }}
            />
          )}

          {activeTab === 'reports' && <ReportsSection refreshTrigger={enquiryRefreshTrigger} />}

          {activeTab === 'activity' && <ActivityLogSection refreshTrigger={enquiryRefreshTrigger} />}

          {activeTab === 'settings' && <SettingsSection admin={admin} />}
        </main>
      </div>
    </div>
  );
}
