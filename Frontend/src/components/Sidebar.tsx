export type NavTab = "home" | "history" | "about" | "settings";

export interface RecentChatItem {
  id: string;
  title: string;
}

interface Props {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isOpen: boolean;
  onClose: () => void;
  onNewChat?: () => void;
  onLogout?: () => void;
  recentChats?: RecentChatItem[];
  activeChatId?: string;
  onSelectChat?: (chatId: string) => void;
  userName?: string;
}

const defaultRecentChats: RecentChatItem[] = [
  { id: "c1", title: "Tell me about Ethiopia" },
  { id: "c2", title: "የኢትዮጵያ ስለሰዎች ይወራል?" },
  { id: "c3", title: "What is AI?" },
  { id: "c4", title: "Weather today" },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  onNewChat,
  onLogout,
  recentChats = defaultRecentChats,
  activeChatId = "c1",
  onSelectChat,
  userName = "Devo",
}: Props) {
  function handleSelect(tab: NavTab) {
    onSelectTab(tab);
    onClose();
  }

  function handleNewChat() {
    onSelectTab("home");
    onNewChat?.();
    onClose();
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-xs lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar / Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 lg:w-64 lg:static shrink-0 flex flex-col justify-between p-3.5 text-white shadow-2xl transition-transform duration-300 ease-out lg:translate-x-0 lg:rounded-3xl ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          background:
            "linear-gradient(180deg, #06184c 0%, #0d2b7a 36%, #6d28d9 68%, #db2777 88%, #f472b6 100%)",
        }}
      >
        {/* Top Section */}
        <div className="flex flex-col min-h-0 flex-1">
          {/* Header Row (like ChatGPT) */}
          <div className="flex items-center justify-between px-2 py-2 mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center text-lg shadow-sm">
                🤖
              </div>
              <span className="text-base font-bold tracking-tight">
                AI Voice
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleSelect("history")}
                className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-white/85 hover:text-white transition cursor-pointer"
                aria-label="Search history"
                title="Search history"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 5.5 5.5a7.5 7.5 0 0 0 11.15 11.15Z"
                  />
                </svg>
              </button>

              {/* Close button (mobile only) */}
              <button
                type="button"
                onClick={onClose}
                className="lg:hidden w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-white/90 cursor-pointer"
                aria-label="Close sidebar"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Primary Actions */}
          <nav className="space-y-1">
            <button
              type="button"
              onClick={handleNewChat}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === "home"
                  ? "bg-white/20 text-white shadow-sm ring-1 ring-white/25"
                  : "text-white/90 hover:bg-white/15 hover:text-white"
              }`}
            >
              <svg
                className="w-4 h-4 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.862 4.487a2.1 2.1 0 1 1 2.97 2.97L7.5 19.79 3 21l1.21-4.5L16.862 4.487Z"
                />
              </svg>
              <span>New chat</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelect("history")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === "history"
                  ? "bg-white/20 text-white shadow-sm ring-1 ring-white/25"
                  : "text-white/90 hover:bg-white/15 hover:text-white"
              }`}
            >
              <svg
                className="w-4 h-4 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v6l4 2m6-2a10 10 0 1 1-18.36-5.5M3 4v4h4"
                />
              </svg>
              <span>History</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelect("settings")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === "settings"
                  ? "bg-white/20 text-white shadow-sm ring-1 ring-white/25"
                  : "text-white/90 hover:bg-white/15 hover:text-white"
              }`}
            >
              <svg
                className="w-4 h-4 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37a1.724 1.724 0 0 0 2.572-1.065Z"
                />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>Settings</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelect("about")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === "about"
                  ? "bg-white/20 text-white shadow-sm ring-1 ring-white/25"
                  : "text-white/90 hover:bg-white/15 hover:text-white"
              }`}
            >
              <svg
                className="w-4 h-4 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="9" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 11v5m0-8h.01"
                />
              </svg>
              <span>About Us</span>
            </button>
          </nav>

          {/* Recents List (Scrollable like ChatGPT) */}
          <div className="mt-6 flex-1 min-h-0 flex flex-col">
            <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-white/65 mb-2">
              Recents
            </h3>
            <div className="flex-1 overflow-y-auto space-y-1 pr-1">
              {recentChats.length === 0 ? (
                <p className="px-3 text-xs text-white/60 italic">
                  No recent chats yet
                </p>
              ) : (
                recentChats.map((chat) => {
                  const isSelected = activeChatId === chat.id;
                  return (
                    <button
                      key={chat.id}
                      type="button"
                      onClick={() => {
                        onSelectChat?.(chat.id);
                        onSelectTab("home");
                        onClose();
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm truncate transition cursor-pointer ${
                        isSelected
                          ? "bg-white/20 text-white font-medium"
                          : "text-white/85 hover:bg-white/10 hover:text-white"
                      }`}
                      title={chat.title}
                    >
                      {chat.title}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Bottom User Profile & Logout (like ChatGPT footer) */}
        <div className="mt-4 pt-3 border-t border-white/20 space-y-2">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl bg-white/10">
            <div className="w-9 h-9 rounded-full bg-amber-400 text-slate-900 font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
              {userName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-tight truncate">
                {userName}
              </p>
              <p className="text-[11px] text-white/75 leading-tight">
                Free Plan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onLogout?.();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-white/95 hover:bg-white/20 transition cursor-pointer"
          >
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6A2.25 2.25 0 0 0 5.25 5.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
              />
            </svg>
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
}