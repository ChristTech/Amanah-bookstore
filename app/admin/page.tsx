'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useCatalogue } from '@/context/CatalogueContext';
import { useTheme } from '@/context/ThemeContext';
import {
  BRAND_ASSETS,
  type AdminInvite,
  type BlogPost,
  type Book,
  type DiscountCode,
  type PodcastEpisode,
  type ReaderInquiry,
} from '@/data/catalogue';
import { FIREBASE_PROJECT_ID, FIRESTORE_DATABASE_ID } from '@/lib/firebase';
import {
  fetchAdminStudioBundle,
  seedDefaultCatalogueToFirestore,
} from '@/lib/studioRepository';
import BooksManager from '@/components/AdminStudio/BooksManager';
import PodcastsManager from '@/components/AdminStudio/PodcastsManager';
import BlogManager from '@/components/AdminStudio/BlogManager';
import PricingDiscountsManager from '@/components/AdminStudio/PricingDiscountsManager';
import InboxManager from '@/components/AdminStudio/InboxManager';
import AdminsManager from '@/components/AdminStudio/AdminsManager';
import FlippingBookLoader from '@/components/FlippingBookLoader/FlippingBookLoader';

type StudioTab = 'books' | 'podcasts' | 'blog' | 'pricing' | 'inbox' | 'team';

const FIRESTORE_RULES_CONSOLE_URL = `https://console.firebase.google.com/project/${encodeURIComponent(
  FIREBASE_PROJECT_ID
)}/firestore/databases/${encodeURIComponent(FIRESTORE_DATABASE_ID)}/security/rules`;

export default function AdminStudioPage() {
  const { theme } = useTheme();
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    logOut,
    storeSettings,
    refreshCatalogue,
  } = useCatalogue();

  const iconSrc = theme === 'dark' ? BRAND_ASSETS.iconDarkBg : BRAND_ASSETS.iconLightBg;

  const [activeTab, setActiveTab] = useState<StudioTab>('books');
  const [adminBooks, setAdminBooks] = useState<Book[]>([]);
  const [adminPodcasts, setAdminPodcasts] = useState<PodcastEpisode[]>([]);
  const [adminBlogPosts, setAdminBlogPosts] = useState<BlogPost[]>([]);
  const [adminDiscounts, setAdminDiscounts] = useState<DiscountCode[]>([]);
  const [adminInquiries, setAdminInquiries] = useState<ReaderInquiry[]>([]);
  const [adminInvites, setAdminInvites] = useState<AdminInvite[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);
  const [studioPermissionDenied, setStudioPermissionDenied] = useState(false);
  const [studioLoadError, setStudioLoadError] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdminData(true);
    try {
      const result = await fetchAdminStudioBundle();
      setAdminBooks(result.books);
      setAdminPodcasts(result.podcasts);
      setAdminBlogPosts(result.blogPosts);
      setAdminDiscounts(result.discounts);
      setAdminInquiries(result.inquiries);
      setAdminInvites(result.invites);
      setStudioPermissionDenied(result.permissionDenied);
      setStudioLoadError(result.errorMessage);
    } catch (err) {
      setStudioLoadError(
        err instanceof Error ? err.message : 'Unable to sync Author Studio data.'
      );
    } finally {
      setLoadingAdminData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;
    void fetchAdminStudioBundle()
      .then((result) => {
        if (!active) return;
        setAdminBooks(result.books);
        setAdminPodcasts(result.podcasts);
        setAdminBlogPosts(result.blogPosts);
        setAdminDiscounts(result.discounts);
        setAdminInquiries(result.inquiries);
        setAdminInvites(result.invites);
        setStudioPermissionDenied(result.permissionDenied);
        setStudioLoadError(result.errorMessage);
      })
      .catch((err) => {
        if (!active) return;
        setStudioLoadError(
          err instanceof Error ? err.message : 'Unable to sync Author Studio data.'
        );
      });
    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  const handleChanged = useCallback(async () => {
    await Promise.all([loadAdminData(), refreshCatalogue()]);
  }, [loadAdminData, refreshCatalogue]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.'
      );
    }
  };

  const handleSeedCatalogue = async () => {
    setSeeding(true);
    setSeedMessage('');
    try {
      const res = await seedDefaultCatalogueToFirestore();
      await handleChanged();
      setSeedMessage(
        `Imported ${res.booksSeeded} books, ${res.podcastsSeeded} podcast episodes, and ${res.blogPostsSeeded} blog posts into Firestore.`
      );
    } catch (err) {
      setSeedMessage(err instanceof Error ? err.message : 'Unable to import default catalogue.');
    } finally {
      setSeeding(false);
    }
  };

  const unreadInquiriesCount = adminInquiries.filter((i) => i.status === 'new').length;
  const activeDiscountsCount = adminDiscounts.filter((d) => d.active).length;

  return (
    <div className="as-page-wrapper">
      <section className="as-page-banner">
        <div className="as-container as-banner-split">
          <div className="as-reveal is-visible">
            <h1 className="as-page-banner-title">Author Studio</h1>
            <nav className="as-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className="as-sep" aria-hidden="true">•</span>
              <span aria-current="page">Author Studio</span>
            </nav>
          </div>
          <p className="as-banner-chapter-label">Publishing &amp; Store Backend</p>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule is-visible" />
      </div>

      <section className="as-section">
        <div className="as-container">
          {!authReady ? (
            <div className="as-studio-auth-card">
              <FlippingBookLoader
                variant="inline"
                label="Checking studio access…"
                delayMs={400}
              />
            </div>
          ) : !user ? (
            <div className="as-studio-auth-card">
              <img
                src={iconSrc}
                alt=""
                className="as-verso-nib"
                width={20}
                height={44}
                referrerPolicy="no-referrer"
              />
              <span className="as-eyebrow">Private Studio</span>
              <h2 className="as-section-title">Sign in to manage books, blog &amp; podcasts</h2>
              <p className="as-section-desc">
                Upload new editions, publish podcast episodes, write weekly blog posts, adjust NGN
                and USD prices, create discount codes, and review reader inquiries in one place.
              </p>
              {authError && (
                <p className="as-form-feedback as-form-feedback-error" role="alert">
                  {authError}
                </p>
              )}
              <button
                type="button"
                className="as-btn as-btn-gold"
                onClick={handleSignIn}
              >
                <span>Sign in with Google</span>
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="as-studio-auth-card">
              <span className="as-eyebrow">Restricted Area</span>
              <h2 className="as-section-title">Studio access required</h2>
              <p className="as-section-desc">
                You are signed in as <strong>{user.email}</strong>, which does not currently
                have Author Studio administrator permissions. Ask the studio owner to add your
                Google email under <strong>Team &amp; Access</strong>.
              </p>
              <div className="as-studio-form-actions">
                <button type="button" className="as-btn as-btn-outline" onClick={() => void logOut()}>
                  Sign out
                </button>
                <Link href="/" className="as-btn as-btn-gold">
                  Return to Bookstore
                </Link>
              </div>
            </div>
          ) : (
            <div className="as-studio-shell">
              {/* Studio Session Header */}
              <div className="as-studio-topbar">
                <div className="as-studio-user-info">
                  <span className="as-eyebrow">Signed in as Studio Admin</span>
                  <strong>{user.email}</strong>
                </div>
                <div className="as-studio-topbar-actions">
                  <button
                    type="button"
                    className="as-btn as-btn-outline as-btn-sm"
                    disabled={loadingAdminData}
                    onClick={() => void handleChanged()}
                  >
                    {loadingAdminData ? 'Syncing…' : 'Sync'}
                  </button>
                  <Link href="/books" className="as-btn as-btn-outline as-btn-sm">
                    View Storefront ↗
                  </Link>
                  <button
                    type="button"
                    className="as-btn as-btn-outline as-btn-sm"
                    onClick={() => void logOut()}
                  >
                    Sign out
                  </button>
                </div>
              </div>

              {/* Firestore Rules Permission Banner when external Firebase project rules aren't published yet */}
              {studioPermissionDenied && (
                <div className="as-studio-seed-banner" role="alert">
                  <div>
                    <span className="as-eyebrow">Firebase Rules Required</span>
                    <h3>Publish firestore.rules to your {FIREBASE_PROJECT_ID} database</h3>
                    <p>
                      You are signed in as <strong>{user.email}</strong>, and Firestore is online,
                      but database <code>{FIRESTORE_DATABASE_ID}</code> is denying reads/writes
                      until the project’s <code>firestore.rules</code> are published in the
                      Firebase Console.
                    </p>
                  </div>
                  <div className="as-studio-topbar-actions">
                    <a
                      href={FIRESTORE_RULES_CONSOLE_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="as-btn as-btn-gold as-btn-sm"
                    >
                      Open Firebase Rules ↗
                    </a>
                    <button
                      type="button"
                      className="as-btn as-btn-outline as-btn-sm"
                      disabled={loadingAdminData}
                      onClick={() => void handleChanged()}
                    >
                      {loadingAdminData ? 'Checking…' : 'Retry Sync'}
                    </button>
                  </div>
                </div>
              )}

              {!studioPermissionDenied && studioLoadError && (
                <p className="as-form-feedback as-form-feedback-error" role="alert">
                  {studioLoadError}
                </p>
              )}

              {/* One-click initial import banner when Firestore collections are empty */}
              {!loadingAdminData &&
                !studioPermissionDenied &&
                !studioLoadError &&
                (adminBooks.length === 0 ||
                  adminPodcasts.length === 0 ||
                  adminBlogPosts.length === 0) && (
                  <div className="as-studio-seed-banner">
                    <div>
                      <span className="as-eyebrow">Initial Setup</span>
                      <h3>Import existing books, podcasts &amp; blog posts into Firestore</h3>
                      <p>
                        Copy your starter catalogue (5 books, 3 podcast episodes, 3 blog posts, and
                        default pricing) into your live database so you can edit and publish right
                        away.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="as-btn as-btn-gold"
                      disabled={seeding}
                      onClick={handleSeedCatalogue}
                    >
                      {seeding ? 'Importing…' : 'Import Default Catalogue'}
                    </button>
                  </div>
                )}

              {seedMessage && (
                <output className="as-form-feedback as-form-feedback-success">
                  {seedMessage}
                </output>
              )}

              {/* KPI Strip */}
              <div className="as-studio-kpi-grid as-studio-kpi-grid-5">
                <div className="as-studio-kpi-card">
                  <span>Books</span>
                  <strong>{adminBooks.length}</strong>
                </div>
                <div className="as-studio-kpi-card">
                  <span>Podcasts</span>
                  <strong>{adminPodcasts.length}</strong>
                </div>
                <div className="as-studio-kpi-card">
                  <span>Blog Posts</span>
                  <strong>{adminBlogPosts.length}</strong>
                </div>
                <div className="as-studio-kpi-card">
                  <span>Active Promos</span>
                  <strong>{activeDiscountsCount}</strong>
                </div>
                <div className="as-studio-kpi-card">
                  <span>New Inquiries</span>
                  <strong>{unreadInquiriesCount}</strong>
                </div>
              </div>

              {/* Studio Navigation Tabs */}
              <div className="as-studio-tabs" role="tablist" aria-label="Studio sections">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'books'}
                  className={`as-studio-tab ${activeTab === 'books' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('books')}
                >
                  Books ({adminBooks.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'podcasts'}
                  className={`as-studio-tab ${activeTab === 'podcasts' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('podcasts')}
                >
                  Podcasts ({adminPodcasts.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'blog'}
                  className={`as-studio-tab ${activeTab === 'blog' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('blog')}
                >
                  Blog ({adminBlogPosts.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'pricing'}
                  className={`as-studio-tab ${activeTab === 'pricing' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('pricing')}
                >
                  Pricing &amp; Discounts
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'inbox'}
                  className={`as-studio-tab ${activeTab === 'inbox' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('inbox')}
                >
                  Reader Inbox ({unreadInquiriesCount})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'team'}
                  className={`as-studio-tab ${activeTab === 'team' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('team')}
                >
                  Team &amp; Access ({adminInvites.length + 1})
                </button>
              </div>

              {/* Active Tab Panel */}
              {activeTab === 'books' && (
                <BooksManager
                  books={adminBooks}
                  storeSettings={storeSettings}
                  onChanged={handleChanged}
                />
              )}

              {activeTab === 'podcasts' && (
                <PodcastsManager podcasts={adminPodcasts} onChanged={handleChanged} />
              )}

              {activeTab === 'blog' && (
                <BlogManager posts={adminBlogPosts} onChanged={handleChanged} />
              )}

              {activeTab === 'pricing' && (
                <PricingDiscountsManager
                  books={adminBooks}
                  discounts={adminDiscounts}
                  storeSettings={storeSettings}
                  onChanged={handleChanged}
                />
              )}

              {activeTab === 'inbox' && (
                <InboxManager inquiries={adminInquiries} onChanged={handleChanged} />
              )}

              {activeTab === 'team' && (
                <AdminsManager
                  invites={adminInvites}
                  currentUserUid={user.uid}
                  currentUserEmail={user.email || ''}
                  onChanged={handleChanged}
                />
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
