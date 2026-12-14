import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { coverUrl } from '../data/catalog';
import type { PageCard } from '../data/volunteers';

/** Liens vers d'autres pages, illustrés par la couverture d'un document de la page visée. */
export function PageCards({ title, intro, cards, current }: { title: string; intro?: ReactNode; cards: PageCard[]; current?: string }) {
  return (
    <section className="page-cards wrap" aria-labelledby={`page-cards-${cards[0].to}`}>
      <h2 className="page-cards__title" id={`page-cards-${cards[0].to}`}>
        {title}
      </h2>
      {intro && <p className="page-cards__intro">{intro}</p>}
      <ul className="page-cards__list">
        {cards.map((card) => (
          <li key={card.to}>
            <Link to={card.to} className="page-card" aria-current={card.to === current ? 'page' : undefined}>
              <img src={coverUrl(card.cover)} alt="" width={620} height={877} loading="lazy" decoding="async" />
              <span className="page-card__text">
                <span className="cover-item__label">{card.label}</span>
                <span className="page-card__name">{card.name}</span>
                {card.text && <span className="page-card__desc">{card.text}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
