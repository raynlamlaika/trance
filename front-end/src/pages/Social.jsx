import { MessagesSquare, Users } from "lucide-react";
import { NavLink, Outlet, useMatch } from "react-router-dom";

const tabs = [
  { name: "Friends", path: "friends", icon: Users },
  { name: "Chat", path: "chat", icon: MessagesSquare },
];

export default function Social() {
  const isChat = useMatch("/social/chat") !== null;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col px-4 pb-2 pt-4 md:px-8 md:pt-8">
      <nav aria-label="Social" className="flex shrink-0 items-end gap-1 rounded-t-xl bg-[#06080e] px-2 pt-2">
        {tabs.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end
            className={({ isActive }) => `relative flex min-w-0 w-32 items-center gap-2 px-3 text-sm font-medium transition-colors focus-visible:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
              isActive
                ? "z-10 h-9 rounded-t-xl bg-surface text-white"
                : "mb-1 h-7 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <>
                    <span aria-hidden="true" className="pointer-events-none absolute -left-2 bottom-0 size-2 bg-surface [mask-image:radial-gradient(circle_at_0_0,transparent_8px,#000_8px)]" />
                    <span aria-hidden="true" className="pointer-events-none absolute -right-2 bottom-0 size-2 bg-surface [mask-image:radial-gradient(circle_at_100%_0,transparent_8px,#000_8px)]" />
                  </>
                )}
                <Icon size={14} className="shrink-0" aria-hidden="true" />
                {name}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div key={isChat ? "chat" : "friends"} className={`min-h-0 min-w-0 flex-1 rounded-b-xl bg-surface ${isChat ? "flex flex-col overflow-hidden p-2" : "overflow-auto"}`}>
        <Outlet />
      </div>
    </div>
  );
}
