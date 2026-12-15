import React, { useState, useEffect } from 'react';
import { Lock, Settings, CheckCircle2, AlertCircle, Mail, Send } from 'lucide-react';
import { adminFetch, getCachedAdminData } from '../api';
import type { AdminUser } from '../types';

interface SettingsSectionProps {
  admin: AdminUser;
}

export default function SettingsSection({ admin }: SettingsSectionProps) {
  const cachedSettings = getCachedAdminData<{ ok: boolean; settings: any; emailConfig?: any }>(
    '/api/admin/settings'
  );
  const initialAlertEmail =
    cachedSettings?.settings?.alertEmail ||
    cachedSettings?.emailConfig?.alertEmail ||
    'myworkspacegvkdigital@gmail.com';
  const [savedConfig, setSavedConfig] = useState({
    resortName: cachedSettings?.settings?.resortName || 'GVK Resorts',
    emailAlertsEnabled: cachedSettings?.settings ? cachedSettings.settings.emailAlertsEnabled !== false : true,
    alertEmail: initialAlertEmail,
  });
  const [resortName, setResortName] = useState(savedConfig.resortName);
  const [emailAlertsEnabled, setEmailAlertsEnabled] = useState(savedConfig.emailAlertsEnabled);
  const [alertEmail, setAlertEmail] = useState(savedConfig.alertEmail);
  const [transportInfo, setTransportInfo] = useState<{
    mode: string;
    label: string;
    configured: boolean;
  } | null>(cachedSettings?.emailConfig?.transport || null);
  const [settingsMsg, setSettingsMsg] = useState('');
  const [settingsErr, setSettingsErr] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    adminFetch<{ ok: boolean; settings: any; emailConfig?: any }>('/api/admin/settings')
      .then((data) => {
        if (data.settings) {
          const nextSaved = {
            resortName: data.settings.resortName || 'GVK Resorts',
            emailAlertsEnabled: data.settings.emailAlertsEnabled !== false,
            alertEmail: data.settings.alertEmail || data.emailConfig?.alertEmail || 'myworkspacegvkdigital@gmail.com',
          };
          setSavedConfig(nextSaved);
          setResortName(nextSaved.resortName);
          setEmailAlertsEnabled(nextSaved.emailAlertsEnabled);
          setAlertEmail(nextSaved.alertEmail);
        }
        if (data.emailConfig?.transport) {
          setTransportInfo(data.emailConfig.transport);
        }
      })
      .catch(() => {});
  }, []);

  const isSettingsDirty =
    resortName.trim() !== savedConfig.resortName ||
    emailAlertsEnabled !== savedConfig.emailAlertsEnabled ||
    alertEmail.trim().toLowerCase() !== savedConfig.alertEmail.trim().toLowerCase();

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMsg('');
    setSettingsErr('');
    if (!resortName.trim()) {
      setSettingsErr('Property Name cannot be empty.');
      return;
    }
    if (!isSettingsDirty) {
      return;
    }
    setSavingSettings(true);
    try {
      const cleanName = resortName.trim();
      const cleanEmail = alertEmail.trim().toLowerCase();
      const res = await adminFetch<{ ok: boolean; settings: any; emailConfig?: any }>(
        '/api/admin/settings',
        {
          method: 'PATCH',
          body: JSON.stringify({
            resortName: cleanName,
            emailAlertsEnabled,
            alertEmail: cleanEmail,
          }),
        }
      );
      if (res.emailConfig?.transport) setTransportInfo(res.emailConfig.transport);
      setSavedConfig({ resortName: cleanName, emailAlertsEnabled, alertEmail: cleanEmail });
      setResortName(cleanName);
      setAlertEmail(cleanEmail);
      setSettingsMsg('Resort configuration & notification email updated.');
    } catch (err: any) {
      setSettingsErr(err?.message || 'Failed to update settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSendTestEmail = async () => {
    setSendingTest(true);
    setSettingsMsg('');
    setSettingsErr('');
    const unsavedEmailNotice =
      alertEmail.trim().toLowerCase() !== savedConfig.alertEmail.trim().toLowerCase()
        ? ' Note: click Save Settings if you want to save this email for future live alerts.'
        : '';
    try {
      const res = await adminFetch<{
        ok: boolean;
        channel?: string;
        recipient?: string;
        needsActivation?: boolean;
        message?: string;
        error?: string;
      }>('/api/admin/settings/test-email', {
        method: 'POST',
        body: JSON.stringify({ alertEmail: alertEmail.trim() }),
      });

      if (res.needsActivation) {
        setSettingsMsg(
          `FormSubmit sent a one-time activation email to ${res.recipient}. Click "Activate Form" in that inbox once to enable instant notifications (or configure EMAIL_PASS / RESEND_API_KEY).${unsavedEmailNotice}`
        );
      } else {
        setSettingsMsg(
          `Test email dispatched cleanly to ${res.recipient} via ${res.channel || 'email service'}.${unsavedEmailNotice}`
        );
      }
    } catch (err: any) {
      setSettingsErr(err?.message || 'Failed to send test email.');
    } finally {
      setSendingTest(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    if (!currentPassword.trim()) {
      setPwErr('Current password is required.');
      return;
    }
    if (newPassword.length < 8) {
      setPwErr('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword === currentPassword) {
      setPwErr('New password must be different from your current password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr('New password confirmation does not match.');
      return;
    }

    setSavingPw(true);
    try {
      const res = await adminFetch<{ ok: boolean; message: string }>(
        '/api/admin/auth/change-password',
        {
          method: 'POST',
          body: JSON.stringify({ currentPassword, newPassword }),
        }
      );
      setPwMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPwErr(err?.message || 'Could not update password.');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start text-[14px]">
      <form
        onSubmit={handleSaveSettings}
        className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-6 space-y-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center gap-3 border-b border-[#E5E5E5] pb-4">
          <div className="w-9 h-9 rounded-lg bg-[#F5F5F5] flex items-center justify-center shrink-0">
            <Settings className="size-4 text-[#253775]" />
          </div>
          <div>
            <h2 className="text-[18px] font-semibold text-[#20242B]">
              Resort &amp; Notification Settings
            </h2>
            <p className="text-[12.5px] text-[#737373]">
              Configure property metadata and automatic booking &amp; enquiry email alerts
            </p>
          </div>
        </div>

        {settingsMsg && (
          <div className="p-3 bg-[#F0FDF4] border border-[#16A34A]/30 text-[#16A34A] rounded-lg text-[13px] font-medium flex items-start gap-2">
            <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
            <span>{settingsMsg}</span>
          </div>
        )}
        {settingsErr && (
          <div className="p-3 bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] rounded-lg text-[13px] font-medium flex items-start gap-2">
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{settingsErr}</span>
          </div>
        )}

        <div>
          <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
            Property Name
          </label>
          <input
            type="text"
            required
            value={resortName}
            onChange={(e) => setResortName(e.target.value)}
            className="w-full h-10 border border-[#E5E5E5] bg-[#FFFFFF] rounded-lg px-3 text-[14px] text-[#20242B] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 outline-none transition"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
            Booking &amp; Enquiry Notification Email
          </label>
          <div className="relative">
            <Mail className="size-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              required
              value={alertEmail}
              onChange={(e) => setAlertEmail(e.target.value)}
              placeholder="myworkspacegvkdigital@gmail.com"
              className="w-full h-10 pl-9 pr-3 border border-[#E5E5E5] bg-[#FFFFFF] rounded-lg text-[14px] text-[#20242B] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 outline-none transition"
            />
          </div>
          {transportInfo && (
            <div className="mt-2 space-y-1.5">
              <p className="text-[12px] text-[#737373] flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    transportInfo.configured ? 'bg-[#16A34A]' : 'bg-[#D97706]'
                  }`}
                />
                <span>Delivery channel: {transportInfo.label}</span>
              </p>
              {!transportInfo.configured && (
                <p className="text-[12px] text-[#D97706] bg-[#FFFBEB] border border-[#D97706]/30 rounded-lg px-3 py-2 leading-relaxed">
                  SMTP credentials are not configured yet. Add a Gmail App Password as{' '}
                  <code className="font-mono font-semibold">EMAIL_PASS</code> (or{' '}
                  <code className="font-mono font-semibold">RESEND_API_KEY</code>) in your{' '}
                  <code className="font-mono font-semibold">config.env</code> / Vercel Environment
                  Variables to send live inbox emails directly to{' '}
                  <strong>{alertEmail || 'myworkspacegvkdigital@gmail.com'}</strong>.
                </p>
              )}
            </div>
          )}
        </div>

        <label className="flex items-center justify-between gap-3 p-3.5 rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]/60 cursor-pointer select-none">
          <span className="text-[13.5px] font-medium text-[#20242B]">
            Receive Email Alerts for Bookings &amp; Enquiries
          </span>
          <input
            type="checkbox"
            checked={emailAlertsEnabled}
            onChange={(e) => setEmailAlertsEnabled(e.target.checked)}
            className="w-4 h-4 accent-[#253775] cursor-pointer"
          />
        </label>

        <div className="flex flex-wrap flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="submit"
            disabled={savingSettings || !isSettingsDirty || !resortName.trim()}
            className="w-full sm:w-auto h-11 sm:h-10 px-5 bg-[#253775] hover:bg-[#1E2E63] disabled:opacity-50 disabled:cursor-not-allowed text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer shadow-xs transition-colors inline-flex items-center justify-center"
          >
            {savingSettings ? 'Saving...' : 'Save Settings'}
          </button>
          {isSettingsDirty && (
            <button
              type="button"
              disabled={savingSettings}
              onClick={() => {
                setResortName(savedConfig.resortName);
                setEmailAlertsEnabled(savedConfig.emailAlertsEnabled);
                setAlertEmail(savedConfig.alertEmail);
                setSettingsErr('');
                setSettingsMsg('');
              }}
              className="w-full sm:w-auto h-11 sm:h-10 px-4 border border-[#E5E5E5] hover:bg-[#F5F5F5] text-[#20242B] text-[14px] font-medium rounded-lg cursor-pointer transition-colors"
            >
              Reset
            </button>
          )}
          <button
            type="button"
            disabled={sendingTest || !alertEmail.trim()}
            onClick={handleSendTestEmail}
            className="w-full sm:w-auto h-11 sm:h-10 px-4 border border-[#E5E5E5] hover:border-[#253775] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#20242B] text-[14px] font-medium rounded-lg cursor-pointer transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Send className="size-3.5 text-[#253775]" />
            <span>{sendingTest ? 'Sending Test...' : 'Send Test Email'}</span>
          </button>
        </div>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-6 space-y-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center gap-3 border-b border-[#E5E5E5] pb-4">
          <div className="w-9 h-9 rounded-lg bg-[#F5F5F5] flex items-center justify-center shrink-0">
            <Lock className="size-4 text-[#253775]" />
          </div>
          <div>
            <h2 className="text-[18px] font-semibold text-[#20242B]">
              Administrator Security ({admin.username})
            </h2>
            <p className="text-[12.5px] text-[#737373]">
              Update account credentials for the Admin Console
            </p>
          </div>
        </div>

        {pwMsg && (
          <div className="p-3 bg-[#F0FDF4] border border-[#16A34A]/30 text-[#16A34A] rounded-lg text-[13px] font-medium flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{pwMsg}</span>
          </div>
        )}
        {pwErr && (
          <div className="p-3 bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] rounded-lg text-[13px] font-medium flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{pwErr}</span>
          </div>
        )}

        <div>
          <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
            Current Password
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full h-10 border border-[#E5E5E5] bg-[#FFFFFF] rounded-lg px-3 text-[14px] text-[#20242B] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 outline-none transition"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
            New Password (min 8 characters)
          </label>
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full h-10 border border-[#E5E5E5] bg-[#FFFFFF] rounded-lg px-3 text-[14px] text-[#20242B] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 outline-none transition"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
            Confirm New Password
          </label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full h-10 border border-[#E5E5E5] bg-[#FFFFFF] rounded-lg px-3 text-[14px] text-[#20242B] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 outline-none transition"
          />
        </div>

        <button
          type="submit"
          disabled={savingPw}
          className="w-full sm:w-auto h-11 sm:h-10 px-5 bg-[#253775] hover:bg-[#1E2E63] text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer shadow-xs transition-colors inline-flex items-center justify-center"
        >
          {savingPw ? 'Updating Password...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
