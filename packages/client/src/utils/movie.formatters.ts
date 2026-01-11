// Formatter posters TMDB
export const getPosterUrl = (path: string | null | undefined, size: 'w500' | 'original' = 'w500'): string | undefined => {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : undefined;
};

// Formatter notes TMDB
export const formatRating = (n: number | null | undefined): number => {
  return n ? Math.round(n * 10) / 10 : 0;
};

// Formatter année film
export const getYear = (dateString: string | null | undefined): string => {
  return dateString ? dateString.split('-')[0] : '';
};

// tmdbid ou id PostgreSQL
export const getMovieId = (movie: any): number => {
  return movie.tmdbId || movie.id;
};