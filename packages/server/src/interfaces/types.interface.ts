// Types externes TMDB
export interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

export interface TMDBResponse {
  results: TMDBMovie[];
  page: number;
  total_pages: number;
}

export interface TMDBMovieDetail {
  id: number;
  title: string;
  poster_path: string;
  release_date: string;
  vote_average: number;
  overview: string; 
  genres: { id: number; name: string }[];
}

// Types internes
export type MovieInput = {
  tmdbId: number;
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
  voteAverage: number;
  genres: string[];
};