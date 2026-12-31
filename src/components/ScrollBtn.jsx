import { ChevronLeft, ChevronRight } from "lucide-react";

const ScrollBtn = ({ movieContainerRef }) => {
  const scrollMovies = (direction) => {
    if (movieContainerRef.current) {
      movieContainerRef.current.scrollBy({
        left: direction === "left" ? -500 : 500,
        behavior: "smooth",
      });
    }
  };
  return (
    <div className="hidden xl:flex items-center gap-4">
      <button
        onClick={() => scrollMovies("left")}
        className="py-2 px-2 bg-[#222] rounded-full cursor-pointer active:bg-[#333]"
      >
        <ChevronLeft size={32} />
      </button>
      <button
        onClick={() => scrollMovies("right")}
        className="py-2 px-2 bg-[#222] rounded-full cursor-pointer active:bg-[#333]"
      >
        <ChevronRight size={32} />
      </button>
    </div>
  );
};

export default ScrollBtn;
