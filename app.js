const API_KEY = "34c1b036a459322226e3456ba775b29c";
const BASE_URL = "https://api.themoviedb.org/3";
const TRENDING_URL = `${BASE_URL}/trending/movie/week?api_key=${API_KEY}`;
const ACTION_URL = `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=28`;
const COMEDY_URL = `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=35`;
const DRAMA_URL = `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=18`;
const TOP_RATED_URL = `${BASE_URL}/movie/top_rated?api_key=${API_KEY}`;
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

function getSearchUrl(query) {
  return `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(
    query
  )}`;
}

const genreMap = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Science Fiction",
  53: "Thriller",
  10752: "War",
  37: "Western",
};

const trendingRow = document.getElementById("trendingRow");
const actionRow = document.getElementById("actionRow");
const comedyRow = document.getElementById("comedyRow");
const dramaRow = document.getElementById("dramaRow");
const topRatedRow = document.getElementById("topRatedRow");
const watchlistRow = document.getElementById("watchlistRow");
const watchedRow = document.getElementById("watchedRow");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const searchSection = document.getElementById("searchSection");
const searchRow = document.getElementById("searchRow");
const searchMessage = document.getElementById("searchMessage");
const navLinks = document.querySelectorAll(".nav-custom");

let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
let watched = JSON.parse(localStorage.getItem("watched")) || [];
let allFetchedMovies = [];



navLinks.forEach((link) => {
  link.addEventListener("click", function () {
    navLinks.forEach((item) => item.classList.remove("active-link"));
    this.classList.add("active-link");
  });
});

function saveToLocalStorage() {
  localStorage.setItem("watchlist", JSON.stringify(watchlist));
  localStorage.setItem("watched", JSON.stringify(watched));
}
function findMovieByTitle(title) {
  return allFetchedMovies.find((movie) => movie.title === title);
}

function isInList(list, title) {
  return list.some((movie) => movie.title === title);
}
function normalizeMovie(movie) {
  return {
    title: movie.title,
    genre: movie.genre_ids
      .slice(0, 2)
      .map((id) => genreMap[id] || "Unknown")
      .join(", "),
    rating: movie.vote_average.toFixed(1),
    img: `${IMAGE_BASE_URL}${movie.poster_path}`,
  };
}

function createMovieCard(movie, sectionName) {
  const card = document.createElement("div");
  card.classList.add("movie-card");

  const img = document.createElement("img");
  img.src = movie.img;
  img.alt = movie.title;
  img.classList.add("movie-poster");

  const overlay = document.createElement("div");
  overlay.classList.add("movie-overlay");

  const title = document.createElement("h5");
  title.textContent = movie.title;

  const info = document.createElement("p");
  info.textContent = `${movie.genre} · ⭐ ${movie.rating}`;

  const actions = document.createElement("div");
  actions.classList.add("movie-actions");

  if (sectionName === "trending") {
    const watchedBtn = document.createElement("button");
    watchedBtn.classList.add("mini-btn", "watched-btn");
    watchedBtn.textContent = "Watched";
    watchedBtn.dataset.title = movie.title;

    const watchlistBtn = document.createElement("button");
    watchlistBtn.classList.add("mini-btn", "watchlist-btn");
    watchlistBtn.textContent = "Watchlist";
    watchlistBtn.dataset.title = movie.title;

    actions.append(watchedBtn, watchlistBtn);
  }

  if (sectionName === "watchlist") {
    const watchedBtn = document.createElement("button");
    watchedBtn.classList.add("mini-btn", "watched-btn");
    watchedBtn.textContent = "Watched";
    watchedBtn.dataset.title = movie.title;

    const removeBtn = document.createElement("button");
    removeBtn.classList.add("mini-btn", "remove-btn");
    removeBtn.textContent = "Remove";
    removeBtn.dataset.title = movie.title;

    actions.append(watchedBtn, removeBtn);
  }
  if (sectionName === "watched") {
    const removeBtn = document.createElement("button");
    removeBtn.classList.add("mini-btn", "remove-btn");
    removeBtn.textContent = "Remove";
    removeBtn.dataset.title = movie.title;

    actions.append(removeBtn);
  }
  overlay.append(title, info, actions);
  card.append(img, overlay);
  return card;
}

function renderMovies(row, movies, sectionName) {
  row.innerHTML = "";

  movies.forEach((movie) => {
    const card = createMovieCard(movie, sectionName);
    row.appendChild(card);
  });
}

function renderWatchlist() {
  watchlistRow.innerHTML = "";

  watchlist.forEach((movie) => {
    const card = createMovieCard(movie, "watchlist");
    watchlistRow.appendChild(card);
  });
}

function renderWatched() {
  watchedRow.innerHTML = "";

  watched.forEach((movie) => {
    const card = createMovieCard(movie, "watched");
    watchedRow.appendChild(card);
  });
}

async function fetchMovies(url, row) {
  try {
    const response = await fetch(url);
    const data = await response.json();
    const movies = data.results
      .filter((movie) => movie.poster_path && movie.title)
      .map(normalizeMovie);
    movies.forEach((movie) => {
      if (!allFetchedMovies.some((item) => item.title === movie.title)) {
        allFetchedMovies.push(movie);
      }
    });
    renderMovies(row, movies, "trending");
  } catch (error) {
    console.error("Film alınamadı:", error);
  }
}

async function searchMovies(query) {
  try {
    const response = await fetch(getSearchUrl(query));
    const data = await response.json();

    const normalizedQuery = query.trim().toLowerCase();

    const movies = data.results
      .filter((movie) => {
        return movie.poster_path && movie.title && movie.vote_count > 50;
      })
      .sort((a, b) => {
        const aExact = a.title.toLowerCase() === normalizedQuery;
        const bExact = b.title.toLowerCase() === normalizedQuery;

        if (aExact && !bExact) return -1;
        if (!aExact && bExact) return 1;

        return b.vote_count - a.vote_count;
      })
      .map(normalizeMovie);

    searchSection.classList.remove("d-none");
    searchRow.innerHTML = "";
    searchMessage.classList.add("d-none");
    searchMessage.textContent = "";

    movies.forEach((movie) => {
      if (!allFetchedMovies.some((item) => item.title === movie.title)) {
        allFetchedMovies.push(movie);
      }
    });

    if (movies.length === 0) {
      searchMessage.textContent = "No movies found.";
      searchMessage.classList.remove("d-none");
      return;
    }

    renderMovies(searchRow, movies, "trending");
  } catch (error) {
    console.error("Arama sonuçları alınamadı:", error);
    searchSection.classList.remove("d-none");
    searchRow.innerHTML = "";
    searchMessage.textContent = "Something went wrong while searching.";
    searchMessage.classList.remove("d-none");
  }
}

function addToWatchlist(title) {
  const movie = findMovieByTitle(title);

  if (!movie) return;

  if (!isInList(watchlist, title)) {
    watchlist.push(movie);
  }
  watched = watched.filter((movie) => movie.title !== title);
  saveToLocalStorage();
  renderWatchlist();
  renderWatched();
}

function addToWatched(title) {
  const movie = findMovieByTitle(title);

  if (!movie) return;

  if (!isInList(watched, title)) {
    watched.push(movie);
  }

  watchlist = watchlist.filter((movie) => movie.title !== title);

  saveToLocalStorage();
  renderWatchlist();
  renderWatched();
}

function removeFromWatchlist(title) {
  watchlist = watchlist.filter((movie) => movie.title !== title);
  saveToLocalStorage();
  renderWatchlist();
  renderWatched();
}


function removeFromWatched(title) {
  watched = watched.filter((movie) => movie.title !== title);
  saveToLocalStorage();
  renderWatchlist();
  renderWatched();
}

// event listenerlar
searchForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const query = searchInput.value.trim();

  if (!query) {
    searchSection.classList.add("d-none");
    searchRow.innerHTML = "";
    searchMessage.classList.add("d-none");
    return;
  }

  searchMovies(query);
});

document.addEventListener("click", function (e) {
  const title = e.target.dataset.title;

  if (!title) return;

  if (e.target.classList.contains("watchlist-btn")) {
    addToWatchlist(title);
  }

  if (e.target.classList.contains("watched-btn")) {
    addToWatched(title);
  }

  if (e.target.classList.contains("remove-btn")) {
    if (watchlistRow.contains(e.target)) {
      removeFromWatchlist(title);
    }

    if (watchedRow.contains(e.target)) {
      removeFromWatched(title);
    }
  }
});

fetchMovies(TRENDING_URL, trendingRow);
fetchMovies(ACTION_URL, actionRow);
fetchMovies(COMEDY_URL, comedyRow);
fetchMovies(DRAMA_URL, dramaRow);
fetchMovies(TOP_RATED_URL, topRatedRow);
renderWatchlist();
renderWatched();
