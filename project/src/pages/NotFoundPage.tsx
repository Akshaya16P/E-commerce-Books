import { Link } from 'react-router-dom';
import { Home, Search, BookOpen } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md animate-fade-in-up">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center">
          <BookOpen className="w-10 h-10 text-primary-600 dark:text-primary-400" />
        </div>
        <h1 className="text-6xl font-bold bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent mb-4">
          404
        </h1>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Page Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/" className="btn-primary">
            <Home className="w-4 h-4" />
            Go Home
          </Link>
          <Link to="/marketplace" className="btn-secondary">
            <Search className="w-4 h-4" />
            Browse Books
          </Link>
        </div>
      </div>
    </div>
  );
}
