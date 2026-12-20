export type NavTab = "home" | "history" | "about" | "settings";

interface Props {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isOpen: boolean;
  onClose: () => void;
}

const navItems: { id: NavTab; label: string; icon: string }[] = [
  { id: "home", label: "Home", icon: "🏠" },
  { id: "history", label: "Chat History", icon: "🕒" },
  { id: "about", label: "About", icon: "ℹ️" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

export function Sidebar({ activeTab, onSelectTab, isOpen, onClose }: Props) {
  function handleSelect(tab: NavTab) {
    onSelectTab(tab);
    onClose();
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar / Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 lg:w-64 lg:static shrink-0 flex flex-col justify-between p-5 text-white shadow-2xl transition-transform duration-300 ease-out lg:translate-x-0 lg:rounded-3xl ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          background:
            "linear-gradient(180deg, #06184c 0%, #0d2b7a 36%, #6d28d9 68%, #db2777 88%, #f472b6 100%)",
        }}
      >
        <div>
          {/* Close button (mobile only) */}
          <div className="flex justify-end lg:hidden mb-2">
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white text-lg cursor-pointer"
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          {/* Logo Header */}
          <div className="flex flex-col items-center text-center pt-1 pb-6 border-b border-white/15">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-pink-300/30 via-sky-300/20 to-indigo-500/25 border border-white/30 flex items-center justify-center text-4xl shadow-[0_0_25px_rgba(244,114,182,0.35)] mb-3">
              🤖
            </div>
            <h2 className="text-xl font-bold tracking-tight">
              AI Voice Assistant
            </h2>
            <p className="text-xs text-pink-100/95 mt-1 italic">
              Speak • Ask • Get Answer
            </p>
          </div>

          {/* Navigation */}
          <nav className="mt-6 space-y-2">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition cursor-pointer ${
                    active
                      ? "bg-gradient-to-r from-[#2e73ff] via-[#8b5cf6] to-[#ec4899] text-white shadow-[0_8px_22px_rgba(236,72,153,0.45)] ring-1 ring-white/30"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Brand Footer */}
        <div className="mt-8 pt-4 border-t border-white/20 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/15 border border-white/25 text-2xl mb-2 shadow-sm">
            🏛️
          </div>
          <p className="text-xs text-pink-50 leading-relaxed italic font-medium">
            Smart AI for
            <br />a Smarter Tomorrow
          </p>
        </div>
      </aside>
    </>
  );
}