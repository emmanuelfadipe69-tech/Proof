import AuthPanel from './AuthPanel';

export default function ImplorePublic({ onAuthenticated }) {
  return <AuthPanel onAuthenticated={onAuthenticated} gate />;
}
