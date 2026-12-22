/**
 * Home dashboard. Shows the product hero and the capture-mode cards in two
 * grids (three large modes, four smaller actions). Each card navigates to its
 * route via the shared UI store. Real recording flows are added in later
 * milestones; here the cards are live navigation targets.
 */
import { useUiStore } from '../store/uiStore.js';
import { HOME_CARDS } from '../app/homeCards.js';

export default function HomePage() {
  const setRoute = useUiStore((s) => s.setRoute);
  const large = HOME_CARDS.filter((card) => card.size === 'large');
  const small = HOME_CARDS.filter((card) => card.size === 'small');

  return (
    <div className="home">
      <header className="home__hero">
        <h1>Shakil Screen Recoder</h1>
        <p>Capture your screen with ease and create amazing content</p>
      </header>

      <div className="home__grid home__grid--large">
        {large.map((card) => (
          <Card key={card.id} card={card} onOpen={() => setRoute(card.id)} />
        ))}
      </div>

      <div className="home__grid home__grid--small">
        {small.map((card) => (
          <Card key={card.id} card={card} onOpen={() => setRoute(card.id)} />
        ))}
      </div>
    </div>
  );
}

function Card({ card, onOpen }) {
  const Icon = card.icon;
  return (
    <button className={`card card--${card.size}`} onClick={onOpen}>
      <span className="card__icon">
        <Icon size={card.size === 'large' ? 28 : 22} />
      </span>
      <span className="card__title">{card.title}</span>
      <span className="card__subtitle">{card.subtitle}</span>
    </button>
  );
}
