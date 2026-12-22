import React from 'react';
import { Phone, Mail } from 'lucide-react';

export function getTelHref(phone?: string): string {
  const raw = String(phone || '').trim();
  if (!raw) return '';
  const hasPlus = raw.startsWith('+');
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 7) return '';
  return `tel:${hasPlus ? '+' : ''}${digits}`;
}

export function getMailtoHref(email?: string): string {
  const clean = String(email || '').trim();
  if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return '';
  return `mailto:${clean}`;
}

interface ContactActionButtonsProps {
  phone?: string;
  email?: string;
  name?: string;
  variant?: 'table' | 'mobile' | 'modal';
  className?: string;
}

export default function ContactActionButtons({
  phone,
  email,
  name,
  variant = 'table',
  className = '',
}: ContactActionButtonsProps) {
  const telHref = getTelHref(phone);
  const mailtoHref = getMailtoHref(email);
  const targetLabel = name ? ` ${name}` : '';

  const sizeCls =
    variant === 'table'
      ? 'px-2 py-0.5 text-[11px] rounded-md gap-1'
      : variant === 'mobile'
      ? 'flex-1 py-2 px-3 text-[12.5px] rounded-lg gap-1.5 justify-center'
      : 'px-3 py-1.5 text-[12.5px] rounded-lg gap-1.5';

  const iconCls = variant === 'table' ? 'size-3 shrink-0' : 'size-3.5 shrink-0';

  return (
    <div className={`inline-flex items-center gap-1.5 ${variant === 'mobile' ? 'w-full' : ''} ${className}`}>
      {telHref ? (
        <a
          href={telHref}
          onClick={(e) => e.stopPropagation()}
          title={`Call${targetLabel} (${phone})`}
          aria-label={`Call${targetLabel} at ${phone}`}
          className={`inline-flex items-center font-medium border border-[#16A34A]/35 bg-[#F0FDF4] hover:bg-[#DCFCE7] text-[#15803D] no-underline transition-colors cursor-pointer ${sizeCls}`}
        >
          <Phone className={iconCls} />
          <span>Call</span>
        </a>
      ) : (
        <span
          aria-disabled="true"
          title="No phone number available"
          className={`inline-flex items-center font-medium border border-[#E5E5E5] bg-[#F5F5F5] text-[#737373] opacity-55 cursor-not-allowed ${sizeCls}`}
        >
          <Phone className={iconCls} />
          <span>Call</span>
        </span>
      )}

      {mailtoHref ? (
        <a
          href={mailtoHref}
          onClick={(e) => e.stopPropagation()}
          title={`Mail${targetLabel} (${email})`}
          aria-label={`Mail${targetLabel} at ${email}`}
          className={`inline-flex items-center font-medium border border-[#253775]/30 bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#253775] no-underline transition-colors cursor-pointer ${sizeCls}`}
        >
          <Mail className={iconCls} />
          <span>Mail</span>
        </a>
      ) : (
        <span
          aria-disabled="true"
          title="No email address available"
          className={`inline-flex items-center font-medium border border-[#E5E5E5] bg-[#F5F5F5] text-[#737373] opacity-55 cursor-not-allowed ${sizeCls}`}
        >
          <Mail className={iconCls} />
          <span>Mail</span>
        </span>
      )}
    </div>
  );
}
