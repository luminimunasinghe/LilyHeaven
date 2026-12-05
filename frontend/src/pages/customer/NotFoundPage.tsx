import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/States';

export default function NotFoundPage() {
  return (
    <div className="container-page py-16">
      <EmptyState title="Page not found" message="The page you’re looking for doesn’t exist or has moved." action={<Link to="/" className="btn-primary">Go to home</Link>} />
    </div>
  );
}
