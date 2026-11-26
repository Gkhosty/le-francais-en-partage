import { assetUrl } from '../data/catalog';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`logo-card ${className}`}>
      <img src={assetUrl('img/logo-emmaus-solidarite.webp')} alt="Emmaüs Solidarité, de la rue à la vie !" width={1827} height={861} />
    </span>
  );
}
