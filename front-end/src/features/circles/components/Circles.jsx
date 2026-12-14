import { Fragment } from "react";
import { NavLink, Outlet, useMatch } from "react-router-dom";
import { Plus, LogIn, Inbox, Users, BookOpen, MessagesSquare, CalendarClock } from "lucide-react";

const tabs = [
  {name: "About", path: "about", icon: BookOpen },
  { name: "Create", path: "create", icon: Plus },
  { name: "Join", path: "join", icon: LogIn },
  { name: "Requests", path: "requests", icon: Inbox },
  { name: "Circles", path: "circles", icon: Users },
  { name: "Schedule", path: "schedule", icon: CalendarClock },
  { name: "Chats", path: "chats", icon: MessagesSquare },
];

export default function Circles() {
  const activeTab = useMatch("/circles/:tab")?.params.tab;
  const activeIndex = tabs.findIndex((tab) => tab.path === activeTab);
  const isChatTab = activeTab === "chats";

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col px-4 pb-2 pt-4 md:px-8 md:pt-8 [&_*]:[scrollbar-width:none] [&_*::-webkit-scrollbar]:hidden">
      {/* Tab strip */}
      <div
        role="tablist"
        className="flex shrink-0 items-end rounded-t-xl bg-[#06080e] pt-2 px-2"
      >
        {tabs.map((tab, i) => {
          const isActive = i === activeIndex;
          const isLast = i === tabs.length - 1;
          // no separator next to the active tab (Chrome behavior)
          const hideSep = isActive || i + 1 === activeIndex;

          return (
            <Fragment key={tab.path}>
              <NavLink
                to={tab.path}
                role="tab"
                aria-selected={isActive}
                className={`peer relative flex min-w-0 flex-1 basis-0 items-center gap-1 px-1 text-[11px] sm:gap-2 sm:px-3 sm:text-[13px] transition-colors ${                  isActive
                    ? "z-10 h-9 rounded-t-xl bg-surface text-white"
                    : "mb-1 h-7 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {isActive && (
                  <>
                    {/* concave corners */}
                    <span className="absolute bottom-0 -left-2 h-2 w-2 bg-surface [mask-image:radial-gradient(circle_at_0_0,transparent_8px,#000_8px)]" />
                    <span className="absolute bottom-0 -right-2 h-2 w-2 bg-surface [mask-image:radial-gradient(circle_at_100%_0,transparent_8px,#000_8px)]" />
                  </>
                )}
                <tab.icon size={14} className="hidden shrink-0 sm:block" />
                <span className="truncate">{tab.name}</span>
              </NavLink>

              {!isLast && (
                <span
                  aria-hidden
                  className={`h-4 w-px shrink-0 self-center bg-white/25 transition-opacity peer-hover:opacity-0 [&:has(+a:hover)]:opacity-0 ${
                    hideSep ? "opacity-0" : ""
                  }`}
                />
              )}
            </Fragment>
          );
        })}
      </div>

      {/* Panel: same bg as the active tab */}
      <div key={activeTab} className={`min-h-0 min-w-0 flex-1 rounded-b-xl bg-surface ${isChatTab ? "flex flex-col overflow-hidden p-2" : "overflow-auto p-6"}`}>
        <Outlet />
      </div>
    </div>
  );
}
