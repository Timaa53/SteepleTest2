import { db } from '../db';
import { userMovies } from '../db/schema';
import { inArray, eq } from 'drizzle-orm';
import { getGenreNames } from '../utils/genres';

interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

interface TMDBResponse {
  results: TMDBMovie[];
  page: number;
  total_pages: number;
}

interface TMDBMovieDetail {
  id: number;
  title: string;
  poster_path: string;
  release_date: string;
  vote_average: number;
  overview: string; 
  genres: { id: number; name: string }[];
}

export const movieService = {
  // Recherche de films
  async searchMovies(query: string, page: number = 1) {
    if (!process.env.TMDB_TOKEN) throw new Error('TOKEN TMDB missing');

    // Appel API TMDB
    const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}&page=${page}&language=fr-FR`;
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) throw new Error('TMDB error');
    const data = (await response.json()) as TMDBResponse;
    const movies = data.results || [];

    if (movies.length === 0) {
      return { results: [], totalPages: 0 };
    }

    const tmdbIds = movies.map((m) => m.id);

    const knownMovies = await db
      .select()
      .from(userMovies)
      .where(inArray(userMovies.tmdbId, tmdbIds));

    // Merge des infos
    const mergedResults = movies.map((apiMovie) => {
      const localPg = knownMovies.find((dbMovie) => dbMovie.tmdbId === apiMovie.id);

      return {
        id: apiMovie.id,
        title: apiMovie.title,
        posterPath: apiMovie.poster_path,
        releaseDate: apiMovie.release_date,
        voteAverage: apiMovie.vote_average,
        genres: getGenreNames(apiMovie.genre_ids || []),
        isFavorite: localPg ? localPg.isFavorite : false,
        personalNote: localPg ? localPg.noteContent : null,
      };
    });

    return {
      results: mergedResults,
      totalPages: data.total_pages,
    };
  },

  // Détail film par ID
  async getMovieById(tmdbId: number) {
    if (!process.env.TMDB_TOKEN) throw new Error('TOKEN TMDB missing');

    const url = `https://api.themoviedb.org/3/movie/${tmdbId}?language=fr-FR`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` },
    });
    
    const apiMovie = (await response.json()) as TMDBMovieDetail;

    const localPg = await db
      .select()
      .from(userMovies)
      .where(eq(userMovies.tmdbId, tmdbId))
      .then((res) => res[0] || null);

    return {
      id: apiMovie.id,
      title: apiMovie.title,
      posterPath: apiMovie.poster_path,
      releaseDate: apiMovie.release_date,
      voteAverage: apiMovie.vote_average,
      overview: apiMovie.overview,
      genres: apiMovie.genres ? apiMovie.genres.map((g) => g.name) : [],
      isFavorite: localPg ? localPg.isFavorite : false,
      personalNote: localPg ? localPg.noteContent : null,
    };
  }
};