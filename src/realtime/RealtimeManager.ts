import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from '@/services/supabase'
export class RealtimeManager {
  private channels = new Map<string, RealtimeChannel>()
  subscribe(name: string, configure: (channel: RealtimeChannel) => RealtimeChannel) {
    if (!supabase || this.channels.has(name)) return
    const channel = configure(supabase.channel(name))
    this.channels.set(name, channel)
    channel.subscribe()
  }
  unsubscribe(name: string) {
    const channel = this.channels.get(name)
    if (channel && supabase) void supabase.removeChannel(channel)
    this.channels.delete(name)
  }
  dispose() {
    for (const name of this.channels.keys()) this.unsubscribe(name)
  }
}
export const realtime = new RealtimeManager()
