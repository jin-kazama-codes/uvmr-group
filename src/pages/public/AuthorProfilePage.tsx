import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Linkedin } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { Breadcrumbs, EmptyState } from '../../components/ui/UiPrimitives';
import { SeoHead } from '../../components/seo/SeoHead';

export const AuthorProfilePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { state } = usePlatform();

  const author = state.authors.find((a) => a.slug === slug && a.active);

  if (!author) {
    return (
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          title="Author Profile Not Found"
          description="The requested author profile is unavailable or inactive."
          action={
            <Link to="/insights" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold">
              Browse Insights
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <SeoHead
        title={author.metaTitle || `${author.name} | UVMR Group`}
        description={author.metaDescription || author.tagline}
        canonical={`https://uvmrgroup.com/authors/${author.slug}`}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Authors', to: '/insights' },
          { label: author.name },
        ]}
      />

      <div className="uvmr-card p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
        <img
          src={author.image}
          alt={author.name}
          className="w-28 h-32 rounded-2xl object-cover border border-[var(--border-subtle)] bg-[var(--bg-subtle)] shrink-0"
        />
        <div className="space-y-3 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">{author.name}</h1>
              <p className="text-sm font-semibold text-[var(--text-secondary)]">
                {author.designation}
                {author.company ? ` • ${author.company}` : ''}
              </p>
            </div>
            {author.linkedInUrl && (
              <a
                href={author.linkedInUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${author.name} on LinkedIn`}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-crimson)] hover:text-[var(--accent-crimson)] transition-colors"
              >
                <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                <span>LinkedIn</span>
              </a>
            )}
          </div>
          {author.tagline && <p className="text-sm text-[var(--text-muted)] leading-relaxed">{author.tagline}</p>}
        </div>
      </div>

      <div className="uvmr-card p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">About {author.name}</h2>
        <div
          className="text-sm text-[var(--text-secondary)] leading-relaxed space-y-3 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[var(--text-primary)] [&_ul]:list-disc [&_ul]:pl-5"
          dangerouslySetInnerHTML={{ __html: author.aboutHtml }}
        />
      </div>

      <Link
        to="/insights"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-crimson)]"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Strategic Insights
      </Link>
    </div>
  );
};
