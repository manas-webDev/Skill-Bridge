import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function NotFound() {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100dvh-8rem)] flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full text-center space-y-5">
        <p className="text-sm tabular-nums text-muted">
          404 · Page Not Found
        </p>
        <h1 className="text-3xl text-ink">
          We could not find that route.
        </h1>
        <p className="text-sm text-muted">
          The link may have moved or been typed incorrectly.
        </p>
        <div className="pt-2">
          <Link
            to={user ? '/dashboard' : '/'}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-accent text-on-accent hover:bg-accent-hover transition-colors duration-150 whitespace-nowrap"
          >
            {user ? 'Back to Dashboard' : 'Back to Home'}
          </Link>
        </div>
      </div>
    </div>
  );
}
