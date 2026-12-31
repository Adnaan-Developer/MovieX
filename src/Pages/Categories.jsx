import axios from "axios";
import React, { useEffect, useState } from "react";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

const Categories = () => {
  const [genresList, setGenresList] = useState([]);
  const [genresListTv, setGenresListTv] = useState([]);
  useEffect(() => {
    const getGenres = async () => {
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/genre/movie/list?api_key=${apiKey}&language=en-US`,
        );
        const responseTv = await axios.get(
          `https://api.themoviedb.org/3/genre/tv/list?api_key=${apiKey}&language=en-US`,
        );
        setGenresList(response.data.genres);
        setGenresListTv(responseTv.data.genres);
      } catch (error) {
        console.log(error);
      }
    };

    getGenres();
  }, []);

  return (
    <div className="ml-20 py-4">
      <h1 className="text-3xl md:text-5xl font-bold mb-10">Categories</h1>
      <p className="text-2xl font-medium mb-4">Movies</p>
      <div className="flex justify-center items-center gap-4 flex-wrap text-xl md:text-3xl font-medium">
        {genresList.map((item) => {
          return (
            <button className="hover:bg-[#444] active:scale-110 duration-200 transition-transform cursor-pointer md:px-12 px-4 rounded-xl py-4 bg-[#333]">
              {item.name}
            </button>
          );
        })}
      </div>
      <p className="text-2xl font-medium pt-20 pb-4">Tv Shows</p>
      <div className="flex justify-center items-center gap-4 flex-wrap text-xl md:text-3xl font-medium">
        {genresListTv.map((item) => {
          return (
            <button className="hover:bg-[#444] active:scale-110 duration-200 transition-transform cursor-pointer px-4 md:px-12 rounded-xl py-2 md:py-4 bg-[#333]">
              {item.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Categories;
