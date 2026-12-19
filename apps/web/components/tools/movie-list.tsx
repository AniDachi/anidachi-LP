import type { Movie } from "@/lib/movie-picker";
import { groupMovies } from "@/lib/movie-picker";

/** Every movie the picker can land on, so people can see the list before they trust it. */
export function MovieList({ movies, titleOf = (movie) => movie.title, labelOf = (value) => value }: {
  movies: readonly Movie[];
  titleOf?: (movie: Movie) => string;
  labelOf?: (value: string) => string;
}) {
  return (
    <div className="not-prose mb-10 divide-y divide-ani-line rounded-[20px] border border-ani-line bg-ani-panel px-4 sm:px-6">
      {groupMovies(movies, (movie) => movie.genre).map((group) => (
        <details key={group.name} className="py-1">
          <summary className="min-h-11 cursor-pointer py-3 font-medium text-ani-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ani-focus">
            {labelOf(group.name)} <span className="font-normal text-ani-muted">({group.movies.length})</span>
          </summary>
          <ul className="gap-x-8 pb-4 text-sm leading-relaxed text-ani-muted sm:columns-2">
            {group.movies.map((movie) => (
              <li key={movie.id} className="break-inside-avoid py-0.5">
                {titleOf(movie)} ({movie.year})
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
