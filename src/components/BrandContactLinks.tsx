import React from 'react';
import { Facebook, Instagram, Mail } from 'lucide-react';
import '../brand-contact.css';

type BrandContactLinksProps = { compact?: boolean; className?: string };

/** Public Duka Chapchap contact channels shared across the frontend. */
export const BrandContactLinks: React.FC<BrandContactLinksProps> = ({ compact = false, className = '' }) => (
  <div className={`dc-brand-contact-links ${compact ? 'dc-brand-contact-links-compact' : ''} ${className}`.trim()} aria-label="Duka Chapchap contact and social links">
    <a href="mailto:dukachap.ke@gmail.com" aria-label="Email Duka Chapchap">
      <Mail size={compact ? 14 : 16} aria-hidden="true" />
      <span>dukachap.ke@gmail.com</span>
    </a>
    <a href="https://www.instagram.com/dukachap.ke/" target="_blank" rel="noopener noreferrer" aria-label="Duka Chapchap on Instagram">
      <Instagram size={compact ? 14 : 16} aria-hidden="true" />
      <span>Instagram · @dukachap.ke</span>
    </a>
    <a href="https://www.facebook.com/DukaChapchap" target="_blank" rel="noopener noreferrer" aria-label="Duka Chapchap on Facebook">
      <Facebook size={compact ? 14 : 16} aria-hidden="true" />
      <span>Facebook · Duka Chapchap</span>
    </a>
  </div>
);
