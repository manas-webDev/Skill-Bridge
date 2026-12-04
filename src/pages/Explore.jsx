import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, ArrowUpRight, Search } from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { PageBanner } from '../components/common/EditorialImage';
import { SkeletonList } from '../components/common/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { getExploreUsers } from '../services/userService';
import { getSkillMatchInfo } from '../utils/skillUtils';

const STARTER_FILTERS = ['all', 'design', 'python', 'guitar', 'spanish', 'excel', 'marketing'];
const PAGE_SIZE = 50;

export default function Explore() {
  const { user, profile } = useAuth();
  const [learners, setLearners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchText, setSearchText] = useState('');
  const [activeSkill, setActiveSkill] = useState('all');
  const [onlyMatches, setOnlyMatches] = useState(false);

  const debouncedSearch = useDebounce(searchText, 250);
  const requestIdRef = useRef(0);
  const currentUid = user?.uid || null;

  const loadLearners = useCallback(async () => {
    if (!currentUid) return;
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setErrorMsg('');
    try {
      const result = await getExploreUsers(currentUid, PAGE_SIZE);
      if (reqId !== requestIdRef.current) return;
      setLearners(result.users);
      setLastDoc(result.lastDoc);
      setHasMore(result.hasMore);
    } catch {
      if (reqId !== requestIdRef.current) return;
      setLearners([]);
      setLastDoc(null);
      setHasMore(false);
      setErrorMsg('Could not load learners. Please check your connection and try again.');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [currentUid]);

  useEffect(() => {
    loadLearners();
    return () => {
      requestIdRef.current += 1;
    };
  }, [loadLearners]);

  const handleLoadMore = async () => {
    if (!currentUid || !lastDoc || loadingMore) return;
    const reqId = requestIdRef.current;
    setLoadingMore(true);
    setErrorMsg('');
    try {
      const result = await getExploreUsers(currentUid, PAGE_SIZE, lastDoc);
      if (reqId !== requestIdRef.current) return;
      setLearners((prev) => {
        const seen = new Set(prev.map((item) => item.uid));
        const nextItems = result.users.filter((item) => !seen.has(item.uid));
        return [...prev, ...nextItems];
      });
      setLastDoc(result.lastDoc);
      setHasMore(result.hasMore);
    } catch {
      if (reqId !== requestIdRef.current) return;
      setErrorMsg('Could not load more learners. Please try again.');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoadingMore(false);
      }
    }
  };

  const filterChips = [...STARTER_FILTERS];
  for (const person of learners) {
    const personTeach = Array.isArray(person.teachSkills) ? person.teachSkills : [];
    for (const skill of personTeach) {
      const normalized = typeof skill === 'string' ? skill.toLowerCase() : '';
      if (normalized && filterChips.length < 10 && !filterChips.includes(normalized)) {
        filterChips.push(normalized);
      }
    }
  }

  const learnersWithMatches = learners.map((person) => ({
    ...person,
    teachSkills: Array.isArray(person.teachSkills) ? person.teachSkills : [],
    learnSkills: Array.isArray(person.learnSkills) ? person.learnSkills : [],
    displayName: typeof person.displayName === 'string' ? person.displayName : 'Learner',
    city: typeof person.city === 'string' ? person.city : '',
    matchInfo: getSkillMatchInfo(profile, person),
  }));

  const searchLower = debouncedSearch.trim().toLowerCase();
  const filteredLearners = learnersWithMatches
    .filter((person) => {
      if (onlyMatches && person.matchInfo.totalMatches === 0) return false;

      const matchesChip =
        activeSkill === 'all' ||
        person.teachSkills.includes(activeSkill) ||
        person.learnSkills.includes(activeSkill);

      if (!matchesChip) return false;
      if (!searchLower) return true;

      return (
        person.displayName.toLowerCase().includes(searchLower) ||
        person.city.toLowerCase().includes(searchLower) ||
        person.teachSkills.some((s) => s.toLowerCase().includes(searchLower)) ||
        person.learnSkills.some((s) => s.toLowerCase().includes(searchLower))
      );
    })
    .sort((a, b) => {
      if (a.matchInfo.isMutual !== b.matchInfo.isMutual) {
        return a.matchInfo.isMutual ? -1 : 1;
      }
      return b.matchInfo.totalMatches - a.matchInfo.totalMatches;
    });

  const hasOwnSkills =
    (profile?.teachSkills?.length || 0) > 0 || (profile?.learnSkills?.length || 0) > 0;

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-6 lg:py-8 space-y-8">
      <PageBanner>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl text-ink">
              Explore Learners
            </h1>
            <p className="text-xs text-muted mt-1">
              Find peers who teach what you want to learn next.
            </p>
          </div>

          <p className="text-xs tabular-nums text-muted">
            {filteredLearners.length} learners
          </p>
        </div>
      </PageBanner>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-lg">
            <Search
              className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search by skill, name, or city (e.g. guitar, figma, mumbai)..."
              aria-label="Search learners by skill, name, or city"
              className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-base sm:text-sm rounded-lg bg-input text-ink border border-line placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-accent"
            />
          </div>

          <div className="inline-flex p-1 bg-panel border border-line rounded-lg self-start">
            <button
              type="button"
              onClick={() => setOnlyMatches(false)}
              className={`px-3.5 py-1.5 min-h-[36px] text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                !onlyMatches
                  ? 'bg-surface text-ink'
                  : 'text-muted'
              }`}
            >
              All Learners
            </button>
            <button
              type="button"
              onClick={() => setOnlyMatches(true)}
              className={`px-3.5 py-1.5 min-h-[36px] text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                onlyMatches
                  ? 'bg-surface text-accent-text'
                  : 'text-muted'
              }`}
            >
              Best Matches
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by skill">
          {filterChips.map((chip) => {
            const selected = activeSkill === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setActiveSkill(chip)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-full border transition-colors cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'bg-accent text-on-accent border-accent'
                    : 'bg-surface text-muted border-line hover:text-ink'
                }`}
              >
                {chip === 'all' ? 'All Skills' : chip}
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-danger flex flex-wrap items-center justify-between gap-3 text-sm text-danger"
        >
          <span>{errorMsg}</span>
          <Button
            variant="secondary"
            onClick={learners.length === 0 ? loadLearners : handleLoadMore}
            disabled={loading || loadingMore}
          >
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <SkeletonList count={4} />
      ) : errorMsg && learners.length === 0 ? null : filteredLearners.length === 0 ? (
        <div className="bg-surface border border-line rounded-xl p-10 text-center space-y-3">
          <h2 className="text-lg text-ink">
            {learners.length === 0
              ? 'No other learners have joined yet'
              : onlyMatches && !hasOwnSkills
                ? 'Add your skills to unlock Smart Matches'
                : 'No matching learners found'}
          </h2>
          <p className="text-sm text-muted">
            {learners.length === 0
              ? 'As more learners create their profiles, you will see them here ready for skill swaps.'
              : onlyMatches && !hasOwnSkills
                ? 'Add skills you can teach and want to learn in My Skills so we can match you with peers.'
                : 'Try clearing your search text, switching to All Learners, or selecting All Skills.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {onlyMatches && !hasOwnSkills && (
              <Link
                to="/my-skills"
                className="inline-flex items-center px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-accent text-on-accent"
              >
                Add My Skills
              </Link>
            )}
            {(searchText || activeSkill !== 'all' || onlyMatches) && (
              <button
                type="button"
                onClick={() => {
                  setSearchText('');
                  setActiveSkill('all');
                  setOnlyMatches(false);
                }}
                className="inline-flex items-center px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg border border-line hover:bg-subtle cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredLearners.map((person) => {
              const { canLearnFromThem, canTeachThem, totalMatches, isMutual } = person.matchInfo;

              return (
                <article
                  key={person.uid}
                  className={`bg-surface border border-line border-t-2 ${
                    isMutual ? 'border-t-accent' : 'border-t-line-strong'
                  } rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-line-strong transition-colors`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          name={person.displayName}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="text-xs text-muted truncate">
                            {person.city || 'Location not specified'}
                          </p>
                          <h2 className="text-2xl text-ink truncate">
                            {person.displayName}
                          </h2>
                        </div>
                      </div>

                      {totalMatches > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-accent-soft border border-accent-border text-accent-text rounded-full shrink-0">
                          <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="tabular-nums">
                            {isMutual
                              ? 'Mutual Match'
                              : `${totalMatches} ${totalMatches === 1 ? 'Match' : 'Matches'}`}
                          </span>
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-muted leading-relaxed line-clamp-2">
                      {person.bio || 'No bio shared yet.'}
                    </p>

                    {totalMatches > 0 && (
                      <div className="px-3.5 py-2.5 rounded-xl bg-accent-soft border border-accent-border text-xs text-accent-text space-y-0.5">
                        {canLearnFromThem.length > 0 && (
                          <p>
                            You can learn:{' '}
                            <span className="font-medium">{canLearnFromThem.join(', ')}</span>
                          </p>
                        )}
                        {canTeachThem.length > 0 && (
                          <p>
                            You can teach:{' '}
                            <span className="font-medium">{canTeachThem.join(', ')}</span>
                          </p>
                        )}
                      </div>
                    )}

                    <div className="space-y-3 pt-3 border-t border-line-soft text-xs">
                      <div>
                        <span className="block font-medium text-muted mb-1.5">
                          Teaches
                        </span>
                        {person.teachSkills.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {person.teachSkills.map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 bg-subtle border border-line rounded-full text-ink"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted">None listed</span>
                        )}
                      </div>
                      <div>
                        <span className="block font-medium text-muted mb-1.5">
                          Learns
                        </span>
                        {person.learnSkills.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {person.learnSkills.map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 bg-panel/70 border border-line rounded-full text-muted"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted">None listed</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-line-soft flex items-center justify-between">
                    <span className="text-xs tabular-nums text-muted">
                      {person.teachSkills.length + person.learnSkills.length} skills
                    </span>
                    <Link
                      to={`/users/${person.uid}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap"
                    >
                      <span>View &amp; Connect</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button variant="secondary" onClick={handleLoadMore} disabled={loadingMore}>
                {loadingMore ? 'Loading...' : 'Load more'}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
