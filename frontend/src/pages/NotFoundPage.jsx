import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="notfound">
      <div>
        <div className="notfound-code">404</div>
        <h2>Page not found</h2>
        <p>The page you're looking for doesn't exist or was moved.</p>
        <Link to="/" className="btn-primary">
          Back to top stories
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
