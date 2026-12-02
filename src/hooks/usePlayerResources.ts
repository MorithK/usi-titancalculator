
import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabase'
import type { CoreResourceRow } from "@/lib/workspace/core/coreResourceModel";

export type Resource = CoreResourceRow;

export function usePlayerResources(userId: string, resourceRevision: number) {
  const [resources, setResources] = useState<Resource[]>([])
  const [loadedRevision, setLoadedRevision] = useState<number | null>(null)
  const loading = loadedRevision !== resourceRevision
  const [loadError, setLoadError] = useState('')
  const [nowMs, setNowMs] = useState(Date.now)

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    let cancelled = false

    void supabase
      .from('player_resource_overview')
      .select(`
        resource_type_id,
        resource_type,
        resource_name,
        resource_amt::text,
        resource_gain_rate::text,
        last_update,
        gain_active
      `)
      .in('resource_type', ['Fragment', 'Specimen'])
      .neq('resource_type_id', 10)      
      .order('resource_type_id')
      .then(({ data, error }) => {
        if (cancelled) return
        console.log('Resource revision:', resourceRevision)
        console.log('Resource load error:', error)
        console.table(data)
        if (error) {
          setResources([])
          setLoadError(error.message)
        } else {
          setLoadError('')
          setResources(
            (data ?? []).map(row => ({
              ...row,
              resource_amt: row.resource_amt ?? '0',
              resource_gain_rate: row.resource_gain_rate ?? '0'
            }))
          )
        }

        setLoadedRevision(resourceRevision)
        })

    return () => {
      cancelled = true
    }
  }, [userId, resourceRevision])

  return {
    resources: loading ? [] : resources,
    setResources,
    loading,
    loadError,
    nowMs
  }
}
