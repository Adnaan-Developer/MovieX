import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { CircleExclamationPoint, X } from "lucide-react";
import ScrollBtn from "./ScrollBtn";
import MovieCard from "./MovieCard";

const MovieDetails = ({ selectedMoviesId, onClose, setSelectedMovieId }) => {
  const [trailerKey, setTrailerKey] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);
  const [movieDetails, setMovieDetails] = useState(null);
  const [MoreTrailer, setMoreTrailer] = useState([]);
  const [castDetails, setCastDetails] = useState([]);
  const [watchPlatform, setWatchPlatform] = useState([]);
  const [movieLogo, setMovieLogo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [moreLikeThis, setMoreLikeThis] = useState([]);
  const castContainerRef = useRef(null);
  const moreLikeThisRef = useRef(null);
  const trailerAndMoreRef = useRef(null);
  const goToTopRef = useRef(null);

  const apiKey = import.meta.env.VITE_TMDB_API_KEY;

  useEffect(() => {
    if (!selectedMoviesId) return;
    const controller = new AbortController();

    setMovieDetails(null);
    setTrailerKey("");
    setCastDetails([]);
    setWatchPlatform([]);
    setMovieLogo(null);
    setShowTrailer(false);
    setDetailsError("");

    const getDetails = async () => {
      try {
        setIsLoading(true);
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMoviesId}`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );
        setMovieDetails(data);
      } catch (error) {
        if (controller.signal.aborted || axios.isCancel(error)) {
          return;
        }
        setDetailsError("Unable to load movie details.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    const getTrailer = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMoviesId}/videos`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );

        const trailer =
          data?.results?.find(
            (video) =>
              video.site === "YouTube" &&
              video.type === "Trailer" &&
              video.official == true,
          ) ||
          data?.results?.find(
            (video) => video.site === "YouTube" && video.type === "Trailer",
          );

        if (trailer) {
          setTrailerKey(trailer?.key);
          setShowTrailer(true);
        } else {
          console.log("No Trailer available for this movie");
        }
      } catch (error) {
        if (!controller.signal.aborted && !axios.isCancel(error)) {
          console.error("Trailer request failed:", error);
        }
      }
    };

    const getMovieLogo = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMoviesId}/images`,
          {
            params: {
              api_key: apiKey,
              include_image_language: "en,null",
            },
            signal: controller.signal,
          },
        );
        const logos = data.logos || [];
        const selectedLogo =
          logos.find((logo) => logo.iso_639_1 === "en") || logos[0];
        return selectedLogo
          ? `https://image.tmdb.org/t/p/original${selectedLogo.file_path}`
          : null;
      } catch (error) {
        if (!controller.signal.aborted && !axios.isCancel(error)) {
          console.error("Movie logo request failed:", error);
        }
      }
    };

    const getCast = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMoviesId}/credits`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );
        setCastDetails(data.cast);
      } catch (error) {
        if (!controller.signal.aborted && !axios.isCancel(error)) {
          console.error("Cast request failed:", error);
        }
      }
    };

    const whereToWatch = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMoviesId}/watch/providers`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );
        const provider = data?.results?.IN;
        const flatrate = provider?.flatrate || [];
        const rent = provider?.rent || [];

        if (flatrate?.length > 0) {
          setWatchPlatform(flatrate);
        } else if (rent?.length > 0) {
          setWatchPlatform(rent);
        } else {
          setWatchPlatform([]);
        }
      } catch (error) {
        if (!controller.signal.aborted && !axios.isCancel(error)) {
          console.error("Where to Watch request failed:", error);
        }
      }
    };

    const getMoreLikeThis = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMoviesId}/recommendations?api_key=${apiKey}&language=en-US&page=1`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );
        setMoreLikeThis(data.results);
      } catch (error) {
        if (controller.signal.aborted || axios.isCancel(error)) {
          return;
        }
        setDetailsError("Unable to load movie details.");
      }
    };

    const getMoreTrailer = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMoviesId}/videos?api_key=${apiKey}&language=en-US`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );

        const trailers = data.results.filter(
          (vid) => vid.site === "YouTube" && vid.type === "Trailer",
        );
        setMoreTrailer(trailers);
        console.log(MoreTrailer);
      } catch (error) {
        if (controller.signal.aborted || axios.isCancel(error)) {
          return;
        }
        setDetailsError("Unable to load movie details.");
      }
    };

    getDetails();
    const fetchLogo = async () => {
      const logo = await getMovieLogo();
      if (controller.signal.aborted) {
        return null;
      }
      setMovieLogo(logo);
    };
    fetchLogo();
    getTrailer();
    getCast();
    whereToWatch();
    getMoreLikeThis();
    getMoreTrailer();

    return () => {
      controller.abort();
    };
  }, [selectedMoviesId]);

  const handleClose = () => {
    onClose();
    setDetailsError("");
    resetMovieData();
  };

  const resetMovieData = () => {
    setMovieDetails(null);
    setTrailerKey("");
    setCastDetails([]);
    setWatchPlatform([]);
    setMovieLogo(null);
    setShowTrailer(false);
    setDetailsError("");
    setIsLoading(false);
  };

  return (
    <div>
      {selectedMoviesId && (
        <div
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center pt-20 p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            ref={goToTopRef}
            className="relative w-full max-w-5xl h-full rounded-2xl overflow-y-auto scrollbar-track-transparent scrollbar-thumb-[#333] overflow-x-hidden bg-[#181818]"
          >
            {isLoading ? (
              <div className="absolute top-0 left-0 z-50 h-2 w-full overflow-hidden bg-white/10">
                <div className="top-loader-segment absolute top-0 h-full w-[35%] rounded-full bg-blue-600"></div>
              </div>
            ) : detailsError ? (
              <div className="text-5xl font-bold pt-80 flex flex-col justify-center items-center gap-4">
                {detailsError}{" "}
                <p className="text-red-600">
                  {" "}
                  <CircleExclamationPoint size={60} />
                </p>
              </div>
            ) : movieDetails ? (
              <>
                {showTrailer && trailerKey ? (
                  <iframe
                    className="absolute inset-0 aspect-video w-full"
                    src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&playsinline=1`}
                    title={`${movieDetails?.title} trailer`}
                    allow="autoplay; encrypted-media; picture-in-picture; "
                    allowFullScreen
                  />
                ) : (
                  <div>
                    <img
                      className="w-full object-cover absolute inset-0"
                      src={`https://image.tmdb.org/t/p/w1280${movieDetails?.backdrop_path}`}
                      alt={`${movieDetails?.title}`}
                    />

                    {movieLogo ? (
                      <img
                        className="h-30 absolute top-60 left-5 z-30 object-contain"
                        src={movieLogo}
                        alt={`${movieDetails?.title}`}
                      />
                    ) : (
                      <h1 className="text-7xl font-medium absolute top-50 left-5 z-30">
                        {movieDetails?.title}
                      </h1>
                    )}
                  </div>
                )}
                <div className="pt-130 px-8">
                  <h1 className="text-5xl font-bold">{movieDetails?.title}</h1>
                  <p className="mt-4 text-gray-300">{movieDetails?.overview}</p>
                  <div className="flex justify-between items-center py-4">
                    <p className="mt-3 text-gray-400 ">
                      Release: {movieDetails?.release_date} {" • "} IMDB:{" "}
                      {movieDetails?.vote_average?.toFixed(1)}
                    </p>
                    {showTrailer && (
                      <div>
                        <button
                          className="gap-2 z-30 bg-black/70 px-4 py-2 rounded-lg flex"
                          onClick={() => {
                            setShowTrailer(false);
                            setTrailerKey("");
                          }}
                        >
                          <X /> Close Trailer
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <h2 className="text-4xl font-semibold">Cast</h2>
                    <ScrollBtn movieContainerRef={castContainerRef} />
                  </div>
                  <div
                    ref={castContainerRef}
                    className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth scrollbar-none pb-6"
                  >
                    {castDetails?.map((elem, idx) => (
                      <div key={idx} className="shrink-0 wrap-break-word w-30">
                        <img
                          className="h-40 w-30 object-top object-cover rounded-xl"
                          src={
                            elem?.profile_path
                              ? `https://image.tmdb.org/t/p/w185${elem?.profile_path}`
                              : `https://placehold.co/500x750?text=No+Image`
                          }
                          alt={`${elem?.name}`}
                        />
                        <p className="font-medium text-gray-300">
                          {elem?.name}
                        </p>
                        <p className="text-gray-400">{elem?.character}</p>
                      </div>
                    ))}
                  </div>
                  <h2 className="text-3xl font-semibold pb-4">
                    {watchPlatform.length > 0 ? "Where to Watch" : " "}
                  </h2>
                  <div className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth scrollbar-none pb-6">
                    {watchPlatform?.map((elem, idx) => (
                      <div key={idx} className="shrink-0 wrap-break-word w-30">
                        <img
                          className="h-30 w-30 object-cover rounded-sm"
                          src={`https://image.tmdb.org/t/p/w185${elem?.logo_path}`}
                          alt={`${elem?.provider_name}`}
                        />
                        <p className="font-medium text-gray-300">
                          {elem?.provider_name}
                        </p>
                      </div>
                    ))}
                  </div>
                  <section className="py-4">
                    <div className="flex justify-between items-center">
                      <h2 className="text-3xl font-medium">More like this</h2>
                      <ScrollBtn movieContainerRef={moreLikeThisRef} />
                    </div>
                    <div className="h-1 w-50 rounded-full bg-blue-600 mb-2"></div>
                    <div
                      ref={moreLikeThisRef}
                      className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-2 scrollbar-none"
                    >
                      {moreLikeThis.map((movie) => (
                        <MovieCard
                          key={movie.id}
                          onClick={() => setSelectedMovieId(movie.id)}
                          movie={movie}
                        />
                      ))}
                    </div>
                  </section>
                  <div className="py-4">
                    <div className="flex justify-between items-center">
                      <h2 className="text-3xl font-medium">Trailer and More</h2>
                      <ScrollBtn movieContainerRef={trailerAndMoreRef} />
                    </div>
                    <div
                      ref={trailerAndMoreRef}
                      className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-4 scrollbar-none"
                    >
                      {MoreTrailer.map((video, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col shrink-0 w-70 wrap-break-word cursor-pointer"
                        >
                          <img
                            className="w-70"
                            onClick={() => {
                              setTrailerKey(video.key);
                              setShowTrailer(true);
                              goToTopRef.current?.scrollTo({
                                top: 0,
                                behavior: "smooth",
                              });
                            }}
                            src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                            alt={video.name}
                          />
                          <p className="text-xl">{video.name}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : null}
            <button
              onClick={handleClose}
              className="absolute top-5 right-5 z-20"
            >
              <X size={40} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDetails;
