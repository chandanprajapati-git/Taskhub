import { Link } from 'react-router-dom';

export default function Brand({ inverse = false }) {
  return (
    <Link className={`brand ${inverse ? 'brand-inverse' : ''}`} to="/" aria-label="Cognifyz TaskHub home">
      <span className="brand-mark" aria-hidden="true">c</span>
      <span>Cognifyz<span className="brand-light"> TaskHub</span></span>
    </Link>
  );
}
