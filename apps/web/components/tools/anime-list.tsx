import { episodeText, type Series } from "@/lib/anime-picker";

/** Every series the picker can land on, under its main genre. */
export function AnimeList({ series, titleOf = (item) => item.title, labelOf = (value) => value, episodesOf = episodeText }: {
  series: readonly Series[];
  titleOf?: (item: Series) => string;
  labelOf?: (value: string) => string;
  episodesOf?: (item: Series) => string;
}) {
  const genres = [...new Set(series.map((item) => item.genres[0]))].sort();
  return (
    <div className="not-prose mb-10 divide-y divide-ani-line rounded-[20px] border border-ani-line bg-ani-panel px-4 sm:px-6">
      {genres.map((genre) => {
        const items = series.filter((item) => item.genres[0] === genre);
        return (
          <details key={genre} className="py-1">
            <summary className="min-h-11 cursor-pointer py-3 font-medium text-ani-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ani-focus">
              {labelOf(genre)} <span className="font-normal text-ani-muted">({items.length})</span>
            </summary>
            <ul className="gap-x-8 pb-4 text-sm leading-relaxed text-ani-muted sm:columns-2">
              {items.map((item) => (
                <li key={item.id} className="break-inside-avoid py-0.5">
                  {titleOf(item)} ({item.year}, {episodesOf(item)})
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
