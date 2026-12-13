import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useStore = create(
  persist(
    (set, get) => ({
      language: localStorage.getItem('bm_lang') || 'en',
      setLanguage: (lang) => set({ language: lang }),

      onboardingDone: false,
      selectedFeatures: [],
      setOnboardingDone: (done) => set({ onboardingDone: done }),
      setSelectedFeatures: (features) => set({ selectedFeatures: features }),

      activeSection: 'news',
      setActiveSection: (section) => set({ activeSection: section }),

      newsCache: {},
      setNewsCache: (category, data) =>
        set((state) => ({
          newsCache: { ...state.newsCache, [category]: data },
        })),

      theme: 'dark',
      setTheme: (t) => set({ theme: t }),
      textSize: 'default',
      setTextSize: (textSize) => set({ textSize }),
      highContrast: false,
      setHighContrast: (highContrast) => set({ highContrast }),
      reducedMotion: 'system',
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      notifications: true,
      setNotifications: (v) => set({ notifications: v }),

      selectedMapState: '',
      setSelectedMapState: (name) => set({ selectedMapState: name }),

      homeState: 'Delhi',
      setHomeState: (name) => set({ homeState: name }),

      pinnedChannel: null,
      setPinnedChannel: (channel) => set({ pinnedChannel: channel }),

      favoriteStateChannels: {},
      toggleFavoriteStateChannel: (stateName, handle) =>
        set((state) => {
          if (!stateName || !handle) return state
          const curr = state.favoriteStateChannels?.[stateName] || []
          const exists = curr.includes(handle)
          const nextList = exists ? curr.filter((h) => h !== handle) : [...curr.slice(-3), handle]
          return {
            favoriteStateChannels: {
              ...state.favoriteStateChannels,
              [stateName]: nextList,
            },
          }
        }),
      clearFavoriteStateChannels: (stateName) =>
        set((state) => {
          const next = { ...state.favoriteStateChannels }
          delete next[stateName]
          return { favoriteStateChannels: next }
        }),

      bookmarks: [],
      toggleBookmark: (item) =>
        set((state) => {
          const key = item.id || item.link || item.title
          if (!key) return state
          const exists = state.bookmarks.some((b) => (b.id || b.link || b.title) === key)
          if (exists) {
            return {
              bookmarks: state.bookmarks.filter((b) => (b.id || b.link || b.title) !== key),
            }
          }
          const next = [
            {
              id: item.id || key,
              kind: item.kind || 'article',
              title: item.title,
              subtitle: item.subtitle || item.source || item.state || '',
              link: item.link || '',
              route: item.route || '',
              savedAt: new Date().toISOString(),
            },
            ...state.bookmarks,
          ].slice(0, 60)
          return { bookmarks: next }
        }),
      isBookmarked: (key) => {
        if (!key) return false
        return get().bookmarks.some((b) => (b.id || b.link || b.title) === key)
      },
      clearBookmarks: () => set({ bookmarks: [] }),
    }),
    {
      name: 'bharat-monitor-store',
      partialize: (state) => ({
        onboardingDone: state.onboardingDone,
        selectedFeatures: state.selectedFeatures,
        language: state.language,
        theme: state.theme,
        textSize: state.textSize,
        highContrast: state.highContrast,
        reducedMotion: state.reducedMotion,
        notifications: state.notifications,
        homeState: state.homeState,
        favoriteStateChannels: state.favoriteStateChannels,
        bookmarks: state.bookmarks,
      }),
    }
  )
)

export default useStore
