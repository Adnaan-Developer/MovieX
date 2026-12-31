import Sidebar from "./components/Sidebar";
import Home from "./Pages/Home";
import SearchPage from "./Pages/SearchPage";
import { Routes, Route, Link } from "react-router-dom";
import Shows from "./Pages/Shows";
import Watchlist from "./Pages/Watchlist";
import { useEffect, useState } from "react";
import About from "./Pages/About";

const ComingSoon = ({ title }) => {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-center items-center gap-4">
      <h1 className="text-5xl font-bold">{title}</h1>
      <p className="text-gray-400">This section is coming soon!</p>
      <Link
        to="/"
        className="bg-blue-600 px-6 py-3 rounded-lg hover:bg-blue-700"
      >
        Back to Home
      </Link>
    </div>
  );
};

const App = () => {
  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem("watchlist");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("watchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  const [showAddToast, setAddShowToast] = useState(false);
  const [showRemoveToast, setRemoveShowToast] = useState(false);

  const addToWatchList = (movie) => {
    if (!movie) return;

    setWatchlist((prev) => {
      const exists = prev.some(
        (item) => item.id === movie.id && item.media_type === movie.media_type,
      );
      console.log(watchlist);
      if (exists) {
        return prev;
      }
      setAddShowToast(true);
      setTimeout(() => {
        setAddShowToast(false);
      }, 2000);
      return [...prev, movie];
    });
  };

  const removeToWatchList = (movie) => {
    if (!movie) return;
    setWatchlist((prev) =>
      prev.filter(
        (item) =>
          !(item.id === movie.id && item.media_type === movie.media_type),
      ),
    );
    setRemoveShowToast(true);
    setTimeout(() => {
      setRemoveShowToast(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Sidebar />
      <Routes>
        <Route
          path="/"
          element={
            <Home
              watchlist={watchlist}
              addToWatchList={addToWatchList}
              removeToWatchList={removeToWatchList}
              showAddToast={showAddToast}
              showRemoveToast={showRemoveToast}
            />
          }
        />
        <Route
          path="/search"
          element={
            <SearchPage
              watchlist={watchlist}
              addToWatchList={addToWatchList}
              removeToWatchList={removeToWatchList}
              showAddToast={showAddToast}
              showRemoveToast={showRemoveToast}
            />
          }
        />
        <Route
          path="/watchlist"
          element={
            <Watchlist
              watchlist={watchlist}
              addToWatchList={addToWatchList}
              removeToWatchList={removeToWatchList}
              showAddToast={showAddToast}
              showRemoveToast={showRemoveToast}
            />
          }
        />
        <Route
          path="/tv-shows"
          element={
            <Shows
              title="Tv Shows"
              addToWatchList={addToWatchList}
              removeToWatchList={removeToWatchList}
              watchlist={watchlist}
              showAddToast={showAddToast}
              showRemoveToast={showRemoveToast}
            />
          }
        />
        <Route path="/categories" element={<ComingSoon title="Categories" />} />
        <Route path="/about" element={<About title="About" />} />
      </Routes>
    </div>
  );
};

export default App;
