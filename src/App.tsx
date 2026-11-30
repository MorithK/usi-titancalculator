
import type { User } from '@supabase/supabase-js'
import { supabase } from './utils/supabase'
import AppShell from './components/AppShell'
import PlayerSettings from './components/PlayerSettings'
import Login from './components/PlayerLogin'
import { useEffect, useState, useRef  } from 'react'
import CorePanel from './components/CorePanel'
import { applyPurchasePreview, type ApplyPurchases } from './utils/purchaseApi'
import { type WriteGuard } from './utils/writeGuard'
import { importPlayerSnapshot, type ApplyResourceImport } from "@/lib/saveImport/importApi";
import SaveImportPanel from "@/components/SaveImportPanel";
import PlayerOverview from "./components/PlayerOverview";
import WarpPanel from "./components/WarpPanel";
import { usePlayerWorkspace } from '@/hooks/usePlayerWorkspace'
import WorkspaceCorePanel from '@/components/WorkspaceCorePanel'

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [highestSector, setHighestSector] = useState(150)
  const [region, setRegion] = useState(1)
  const [savedRegion, setSavedRegion] = useState(1)
  
  const [saveMessage, setSaveMessage] = useState('')
  const [resourceRevision, setResourceRevision] = useState(0)
  const [progressionRevision, setProgressionRevision] = useState(0)
  
  const writeLock = useRef(false)
  const [writing, setWriting] = useState(false)

  const writeGuard: WriteGuard = {
    begin: () => {
      if (writeLock.current) return false
  
      writeLock.current = true
      setWriting(true)
      return true
    },
  
    end: () => {
      writeLock.current = false
      setWriting(false)
    }
  }
  
  async function savePlayerData() {
    if (!user || !writeGuard.begin()) return
  
    try {
      const { error } = await supabase.rpc(
        'save_player_settings',
        {
          p_highest_sector: highestSector,
          p_region_id: region
        }
      )
  
      if (error) {
        setSaveMessage(`Error: ${error.message}`)
      } else {
        setSaveMessage('Player data saved successfully!')
        setResourceRevision(previous => previous + 1)
        setSavedRegion(region);
      }
    } catch (error) {
      setSaveMessage(
        error instanceof Error
          ? error.message
          : 'Unable to save settings.'
      )
    } finally {
      writeGuard.end()
    }
  }
  
  /**
   * Coordinates purchase operations through the shared write guard.
   *
   * Titan purchases first persist the current component configuration.
   * This allows the player to change equipment and purchase upgrades
   * without manually saving every modified slot.
   *
   * Crew purchases retain their existing behaviour.
   *
   * The write guard covers both requests to prevent another
   * application-level save from interrupting the workflow.
   *
   * IMPORTANT:
   * Saving the layout and applying purchases are separate database
   * transactions. A failed purchase does not undo a successful
   * layout save.
   */
  const applyPurchases: ApplyPurchases = async (
    purchaseType,
    preview,
    titanLayout
  ) => {
    if (!user || !writeGuard.begin()) {
      throw new Error(
        'Authentication required or another save is in progress.'
      )
    }
    
    try {
      /**
      * Titan purchases must use the current component layout.
      *
      * Persist the layout before applying the purchase so the
      * database configuration matches the preview's component IDs.
      *
      * Empty utility slots are preserved using NULL values.
      */
      if (purchaseType === 'titan') {
        if (!titanLayout || titanLayout.length === 0) {
          throw new Error('Titan layout is required.')
        }
      
        const { error: saveError } = await supabase
          .from('player_titan_components')
          .upsert(
            titanLayout.map(slot => ({
              user_id: user.id,
              slot_number: slot.slot_number,
              core_upgrade_id: slot.core_upgrade_id,
            current_level: slot.current_level
            })),
            {
              onConflict: 'user_id,slot_number'
            }
          )
      
        /**
        * Never execute a purchase when the layout save fails.
        * The database must agree with the preview's starting state.
        */
        if (saveError) {
          throw new Error(
            `Unable to save Titan layout: ${saveError.message}`
          )
        }
      }
      
      /**
      * Execute the existing server-side purchase calculation.
      * Supabase validates component IDs, levels, unlocks,
      * and resource availability before deducting resources.
      */
      const result = await applyPurchasePreview(
        purchaseType,
        preview
      )
      
      /**
      * Notify resource consumers that database balances changed.
      * This also invalidates purchase selections and previews
      * associated with the previous resource revision.
      */
      setResourceRevision(previous => previous + 1)
    
        return result
    
    } finally {
      // Always release the lock, including when either request fails.
      writeGuard.end()
      }
  }
  
  const applyResourceImport: ApplyResourceImport =
    async (
      resources, 
      progression, 
      titanComponents, 
      warps, 
      crewUpgrades) => {
      if (!writeGuard.begin()) {
        throw new Error("Another save is in progress.");
      }
  
      try {
        const result = await importPlayerSnapshot(
          resources,
          progression,
          titanComponents,
          warps,
          crewUpgrades
        );

        setHighestSector(result.highest_sector);
        setRegion(result.region_id);
        setSavedRegion(result.region_id);
        setSaveMessage("");
  
        setResourceRevision(previous => previous + 1);
        setProgressionRevision(previous => previous + 1);
  
        return result;
      } finally {
        writeGuard.end();
      }
    };
  
    useEffect(() => {
      supabase.auth.getUser().then(({ data }) => {
        setUser(data.user)
        setLoading(false)
      })

      const { data: { subscription } } =
        supabase.auth.onAuthStateChange((_event, session) => {
          setUser(session?.user ?? null)
          setLoading(false)
        })

      return () => subscription.unsubscribe()
    }, [])

    const userId = user?.id

    useEffect(() => {
      if (!userId) return

      let cancelled = false

      void supabase
        .from('player_saves')
        .select('highest_sector, region_id')
        .eq('user_id', userId)
        .maybeSingle()
        .then(({ data, error }) => {
          if (cancelled) return

          if (error) {
            console.error('Error loading player data:', error)
            return
          }

          if (data) {
            setHighestSector(data.highest_sector)
            setRegion(data.region_id)
            setSavedRegion(data.region_id)
          }
        })

      return () => {
        cancelled = true
      }
    }, [userId])

    async function handleLogin() {
      setError('')

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        setError(error.message)
      }
    }
  
    /**
    * Access the shared in-memory calculator workspace.
    *
    * WorkspaceProvider is mounted above App in main.tsx,
    * so this state survives navigation and authentication
    * transitions without requiring a Supabase account.
    *
    * Authentication remains separate from simulation state.
    */
    const { workspace } = usePlayerWorkspace()

    if (loading) return <p>Loading...</p>
    
    /**
    * Guest application entry point.
    *
    * Guests use the same navigation as signed-in players,
    * but their calculator operates exclusively on the
    * in-memory PlayerWorkspace.
    *
    * The Import section remains available before a snapshot
    * is loaded. Purchase simulation becomes available once
    * the workspace contains imported player data.
    */
    if (!user) {
      return (
        <AppShell
          guest
          initialSection="saveImport"
    
          sections={{
            /**
            * Account access remains available without forcing
            * guests to sign in before using the calculator.
            *
            * Authentication must not silently replace an
            * existing guest workspace.
            */
            overview: (
              <Login
                email={email}
                password={password}
                error={error}
                onEmailChange={setEmail}
                onPasswordChange={setPassword}
                onLogin={handleLogin}
              />
            ),
    
            /**
            * The guest Core section reads the imported
            * simulated snapshot and performs local purchases.
            *
            * No authenticated purchase callback is supplied.
            */
            core: workspace ? (
              <WorkspaceCorePanel />
            ) : (
              <div className="rounded-xl border border-slate-800
                bg-[#111827] p-6">
                <h3 className="font-semibold text-white">
                  No game save loaded
                </h3>
    
                <p className="mt-2 text-sm text-slate-400">
                  Import a game save from the Save Game Import
                  section to begin using the calculator.
                </p>
              </div>
            ),
    
            /**
            * Guest imports initialize the local workspace.
            * Omitting onApplyResourceImport prevents the
            * authenticated database import workflow.
            */
            saveImport: (
              <SaveImportPanel />
            )
          }}
        />
      )
    }

  return (
    <AppShell
      key={user.id}
      userEmail={user.email ?? 'Signed in'}
      onSignOut={() => void supabase.auth.signOut()}
      navigationDisabled={writing}
      
      sections={{
        overview: (
          <PlayerOverview
            userId={user.id}
            highestSector={highestSector}
            farmingRegion={savedRegion}
            revision={progressionRevision}
          />        
        ),
        
        core: (
          <div className="min-w-0 space-y-6">
            <fieldset
              disabled={writing}
              className="min-w-0 space-y-6 border-0 p-0"
            >
              <PlayerSettings
                region={region}
                saveMessage={saveMessage}
                onRegionChange={setRegion}
                onSave={() => void savePlayerData()}
              />
        
              <CorePanel
                userId={user.id}
                highestSector={highestSector}
                resourceRevision={resourceRevision}
                writeGuard={writeGuard}
                onApplyPurchases={applyPurchases}
              />
            </fieldset>
        
            {import.meta.env.DEV && workspace && (
              <section className="space-y-4 border-t border-cyan-800 pt-6">
                <div>
                  <h3 className="text-lg font-semibold text-cyan-300">
                    Shared Workspace Core (Development Comparison)
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    This calculator uses the in-memory PlayerWorkspace.
                    Simulated changes do not write to Supabase.
                  </p>
                </div>
        
                <WorkspaceCorePanel />
              </section>
            )}
          </div>
        ),
                
        saveImport: (
          <fieldset
            disabled={writing}
            className="min-w-0 space-y-6 border-0 p-0"
          >
            <SaveImportPanel
              onApplyResourceImport={applyResourceImport}
            />
          </fieldset>
        ),

        warp: (
          <WarpPanel
            userId={user.id}
            revision={resourceRevision}
          />
        ),
      }}
    />
  )
}


