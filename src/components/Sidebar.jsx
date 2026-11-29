import {Heart, House, Info, LayoutPanelLeft, Popcorn, Search} from 'lucide-react'

const Sidebar = () => {
  return (
    <div className="flex flex-col gap-14 px-2 fixed text-gray-400 justify-center items-center left-0 top-0 z-50 w-20 shrink-0">
      <p className="pb-30">icon</p>
      <button>
        <House />
      </button>
      <button>
        <Search />
      </button>
      <button>
        <Heart />
      </button>
      <button>
        <Popcorn />
      </button>
      <button>
        <LayoutPanelLeft />
      </button>
      <button>
        <Info />
      </button>
    </div>
  );
};

export default Sidebar;
