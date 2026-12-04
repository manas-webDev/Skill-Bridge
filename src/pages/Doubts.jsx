import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Plus, Search } from 'lucide-react';
import { PageBanner } from '../components/common/EditorialImage';
import { SkeletonList } from '../components/common/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { subscribeToQuestions } from '../services/doubtService';
import { formatDate } from '../utils/skillUtils';

const STATUS_FILTERS = ['all', 'open', 'solved'];

export default function Doubts() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const showOnlyMine = searchParams.get('mine') === 'true';

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const debouncedSearch = useDebounce(searchText, 250);

  useEffect(() => {
    setErrorMsg('');
    const unsub = subscribeToQuestions(
      (list) => {
        setQuestions(list);
        setLoading(false);
        setErrorMsg('');
      },
      () => {
        setLoading(false);
        setErrorMsg('Could not load doubts. Please refresh and try again.');
      }
    );
    return () => unsub();
  }, []);
  const searchLower = debouncedSearch.trim().toLowerCase();

  const filtered = questions.filter((item) => {
    if (showOnlyMine && item.authorId !== user?.uid) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (!searchLower) return true;

    return (
      (item.title || '').toLowerCase().includes(searchLower) ||
      (item.body || '').toLowerCase().includes(searchLower) ||
      (item.category || '').toLowerCase().includes(searchLower)
    );
  });

  const handleScopeChange = (mineOnly) => {
    if (mineOnly) {
      setSearchParams({ mine: 'true' });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-6 lg:py-8 space-y-8">
      <PageBanner>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl text-ink">
              {showOnlyMine ? 'My Doubts' : 'DoubtSolve'}
            </h1>
            <p className="text-sm text-muted mt-1">
              {showOnlyMine
                ? 'All your open and solved questions.'
                : 'Ask questions in any subject and help peers.'}
            </p>
          </div>

          <Link
            to="/doubts/ask"
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Ask Doubt</span>
          </Link>
        </div>
      </PageBanner>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search doubts by title, topic, or category..."
            aria-label="Search doubts"
            className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-base sm:text-sm rounded-lg bg-input text-ink border border-line placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-accent"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex p-1 bg-panel border border-line rounded-lg self-start">
            <button
              type="button"
              onClick={() => handleScopeChange(false)}
              className={`px-3.5 py-1.5 min-h-[36px] text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                !showOnlyMine
                  ? 'bg-surface text-ink'
                  : 'text-muted'
              }`}
            >
              All Doubts
            </button>
            <button
              type="button"
              onClick={() => handleScopeChange(true)}
              className={`px-3.5 py-1.5 min-h-[36px] text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                showOnlyMine
                  ? 'bg-surface text-ink'
                  : 'text-muted'
              }`}
            >
              My Doubts
            </button>
          </div>

          <div className="inline-flex p-1 bg-panel border border-line rounded-lg self-start">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 min-h-[36px] text-sm font-medium capitalize rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-surface text-ink'
                    : 'text-muted'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-danger text-sm text-danger"
        >
          {errorMsg}
        </div>
      )}

      {loading ? (
        <SkeletonList count={3} />
      ) : errorMsg && questions.length === 0 ? null : filtered.length === 0 ? (
        <div className="bg-surface border border-line rounded-xl p-10 text-center space-y-3">
          <h2 className="text-lg text-ink">
            {showOnlyMine
              ? 'You have not asked any doubts yet'
              : questions.length === 0
                ? 'No doubts posted yet'
                : 'No questions match your filter'}
          </h2>
          <p className="text-sm text-muted">
            {showOnlyMine
              ? 'Click Ask Doubt above to post your first question and track its status here.'
              : 'Post the first question to get practical help from fellow learners.'}
          </p>
        </div>
      ) : (
        <div className="bg-surface border border-line rounded-xl divide-y divide-line">
          {filtered.map((q) => (
            <Link
              key={q.id}
              to={`/doubts/${q.id}`}
              className={`block p-6 border-l-2 ${
                q.status === 'solved' ? 'border-l-accent' : 'border-l-line-strong'
              } hover:bg-subtle/55 transition-colors space-y-2.5`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span className="px-2 py-0.5 bg-subtle border border-line rounded-full text-ink font-medium">
                    {q.category}
                  </span>
                  <span>· Asked by {q.authorName} · {formatDate(q.createdAt)}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider rounded-full border ${
                    q.status === 'solved'
                      ? 'bg-accent-soft border-accent-border text-accent-text'
                      : 'bg-subtle border-line text-warning'
                  }`}
                >
                  {q.status === 'solved' && (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{q.status}</span>
                </span>
              </div>

              <h2 className="text-xl font-[system-ui,-apple-system,sans-serif] text-ink">
                {q.title}
              </h2>

              <p className="text-sm font-[system-ui,-apple-system,sans-serif] text-muted line-clamp-2 leading-relaxed">
                {q.body}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
