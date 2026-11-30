import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ParsedIntent } from './nlu/parseIntent'
import type { VerifiedDeal } from './logic/dealExtract'
import type { Cluster } from './logic/cluster'

export type FeedTab = 'all' | 'rates' | 'transport' | 'seeds' | 'fert'

export interface UserPost {
  id: string
  type: 'post'
  parsed: ParsedIntent
  postedAt: string
  isNew: boolean
}

export interface AppUser {
  name: string
  village: string
  lat: number
  lng: number
  primaryCrop: string
  phone?: string
}

export interface ClusterJoin {
  clusterId: string
  qty: number
  joinedAt: string
}

interface AppState {
  user: AppUser
  feedTab: FeedTab
  userPosts: UserPost[]
  verifiedReportIds: string[]
  myClusterJoins: Record<string, ClusterJoin>
  customClusters: Cluster[]
  deals: VerifiedDeal[]
  quickPostOpen: boolean

  setFeedTab: (tab: FeedTab) => void
  addUserPost: (parsed: ParsedIntent) => void
  removeUserPost: (id: string) => void
  verifyReport: (id: string) => void
  joinCluster: (clusterId: string, qty: number) => void
  leaveCluster: (clusterId: string) => void
  addCustomCluster: (cluster: Cluster) => void
  addDeal: (deal: VerifiedDeal) => void
  openQuickPost: () => void
  closeQuickPost: () => void
  setUser: (u: Partial<AppUser>) => void
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: {
        name: 'Ramesh Kumar',
        village: 'Raj Nagar',
        lat: 29.32,
        lng: 76.31,
        primaryCrop: 'wheat',
        phone: undefined,
      },
      feedTab: 'all',
      userPosts: [],
      verifiedReportIds: [],
      myClusterJoins: {},
      customClusters: [],
      deals: [],
      quickPostOpen: false,

      setFeedTab: (tab) => set({ feedTab: tab }),

      addUserPost: (parsed) => set((s) => ({
        userPosts: [
          {
            id: `up-${Date.now()}`,
            type: 'post',
            parsed,
            postedAt: new Date().toISOString(),
            isNew: true,
          },
          ...s.userPosts,
        ],
      })),

      removeUserPost: (id) => set((s) => ({
        userPosts: s.userPosts.filter((p) => p.id !== id),
      })),

      verifyReport: (id) => set((s) => ({
        verifiedReportIds: s.verifiedReportIds.includes(id)
          ? s.verifiedReportIds
          : [...s.verifiedReportIds, id],
      })),

      joinCluster: (clusterId, qty) => set((s) => ({
        myClusterJoins: {
          ...s.myClusterJoins,
          [clusterId]: { clusterId, qty, joinedAt: new Date().toISOString() },
        },
      })),

      leaveCluster: (clusterId) => set((s) => {
        const j = { ...s.myClusterJoins }
        delete j[clusterId]
        return { myClusterJoins: j }
      }),

      addCustomCluster: (cluster) => set((s) => ({
        customClusters: [cluster, ...s.customClusters],
      })),

      addDeal: (deal) => set((s) => ({
        deals: [deal, ...s.deals],
      })),

      openQuickPost:  () => set({ quickPostOpen: true }),
      closeQuickPost: () => set({ quickPostOpen: false }),

      setUser: (u) => set((s) => ({ user: { ...s.user, ...u } })),
    }),
    {
      name: 'sabki-mandi-store',
      partializer: (state: AppState) => ({
        userPosts: state.userPosts,
        verifiedReportIds: state.verifiedReportIds,
        myClusterJoins: state.myClusterJoins,
        customClusters: state.customClusters,
        deals: state.deals,
        user: state.user,
      }),
    } as any
  )
)
