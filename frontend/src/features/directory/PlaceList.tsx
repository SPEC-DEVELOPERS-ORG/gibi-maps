import type { Category, PublicPlace } from "@gibi-maps/shared";

interface Props {
  places: readonly PublicPlace[];
  categories: readonly Category[];
}

export function PlaceList({ places, categories }: Props) {
  const labels = new Map(categories.map((category) => [category.key, category.label]));

  return (
    <section className="stack" aria-labelledby="places-title">
      <h2 id="places-title">
        Places <span className="muted">({places.length})</span>
      </h2>
      <ul className="place-list">
        {places.map((place) => (
          <li key={place.placeId} className="place-list__item">
            <span className="place-list__name">{place.name}</span>
            <span className="place-list__category">{labels.get(place.categoryKey)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
