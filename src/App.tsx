
import type { User } from '@supabase/supabase-js'
import { supabase } from './utils/supabase'
import AppShell from './components/AppShell'
import Login from './components/overview/PlayerLogin'
import { useEffect, useState, useRef  } from 'react'
import { type WriteGuard } from './utils/writeGuard'
import { importPlayerSnapshot, type ApplyResourceImport } from "@/lib/saveImport/importApi";
import SaveImportPanel from "@/components/saveImport/SaveImportPanel";
import PlayerOverview from "./components/overview/PlayerOverview";
import WarpPanel from "./components/warp/WarpPanel";
import { usePlayerWorkspace } from '@/hooks/usePlayerWorkspace'
import WorkspaceCorePanel from '@/components/core/WorkspaceCorePanel'
import { loadCloudPlayerSnapshot } from '@/lib/workspace/loadCloudPlayerSnapshot'
import { currentImportTimestamp } from "@/lib/workspace/workspaceSource";
import CrewPanel from "@/components/crew/CrewPanel";
import WorkspaceSynthPanel, { type SynthRates } from "@/components/synth/WorkspaceSynthPanel";

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loginPending, setLoginPending] = useState(false)
  const loginLock = useRef(false)
  const [highestSector, setHighestSector] = useState(150)
  const [savedRegion, setSavedRegion] = useState(1)
  const [resourceRevision, setResourceRevision] = useState(0)
  const [progressionRevision, setProgressionRevision] = useState(0)
  const [loadingCloud, setLoadingCloud] = useState(false)
  const [autoLoadingCloud, setAutoLoadingCloud] = useState(false)
  const [cloudMessage, setCloudMessage] = useState('')
  const [synthRateState, setSynthRateState] = useState<{source:string;rates:SynthRates}>({source:"",rates:{synth:"",fixture:""}})
  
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
      
  const applyResourceImport: ApplyResourceImport =
    async (
      resources, 
      progression, 
      titanComponents, 
      warps, 
      crewUpgrades,
      splicedCrew,
      crewPoints,
      archive) => {

      if (
        (archive.restoreFromHistory || workspace?.hasUnsavedChanges) &&
        !window.confirm(
          archive.restoreFromHistory
            ? `Load "${archive.saveName}" directly into your workspace?\n\nThis replaces your current cloud player state and local workspace, including any unsaved changes or import drafts. The archived export remains unchanged.\n\nContinue?`
            : "Importing this game save will replace your current " +
              "calculator simulation and discard unsaved changes.\n\nContinue?"
        )
      ) {
        throw new Error("Import cancelled.");
      } 

      if (!writeGuard.begin()) {
        throw new Error("Another save is in progress.");
      }
  
      try {
        const {data: auth, error: authError} = await supabase.auth.getUser();
        if (authError || !user || auth.user?.id !== user.id) throw new Error('Your account changed. Sign in again before importing.');
        const result = await importPlayerSnapshot(
          resources,
          progression,
          titanComponents,
          warps,
          crewUpgrades,
          splicedCrew,
          crewPoints,
          archive
        );

        setHighestSector(result.highest_sector);
        setSavedRegion(result.region_id);
  
        setResourceRevision(previous => previous + 1);
        setProgressionRevision(previous => previous + 1);

        let workspaceRestored = false;
        // The database import has succeeded.
        // Refresh the shared calculator's imported baseline.
        try {
          const snapshot = await loadCloudPlayerSnapshot(Date.now(), archive.importString);

          loadSnapshot(snapshot, {            
            gameVersion: archive.gameVersion,
            compatibilityVersion: archive.compatibilityVersion,
            gameSaveTimestamp: archive.gameTimestamp,
            importedAt: currentImportTimestamp()          
          });
          workspaceRestored = true;
          setCloudMessage(
            "Game save imported and calculator workspace refreshed."
          );
        } catch (cause) {
          // The import has already succeeded in Supabase.
          // A workspace refresh failure must not be reported
          // as a failed database import.
          setCloudMessage(
            "Game save saved to Supabase, but the calculator " +
            "workspace could not be refreshed. " +
            (cause instanceof Error ? cause.message : "")
          );
        }

        return { ...result, workspaceRestored };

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
            setSavedRegion(data.region_id)
          }
        })

      return () => {
        cancelled = true
      }
    }, [userId])

    async function handleLogin() {
      if (loginLock.current || !email.trim() || !password) return
      loginLock.current = true
      setLoginPending(true)
      setError('')
      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })
        if (error) setError(error.message)
        else setPassword('')
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Unable to sign in.')
      } finally {
        loginLock.current = false
        setLoginPending(false)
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
    const {
      workspace,
      loadSnapshot
    } = usePlayerWorkspace()
    
    // Manual in-game speed readings survive tab navigation, but not a new
    // import or account change: they are observations, not derived stats.
    const synthSource = (user?.id ?? "guest") + ":" + (workspace?.source.importedAt ?? "");
    const synthRates = synthRateState.source === synthSource ? synthRateState.rates : {synth:"",fixture:""};
    const synthPanel = <WorkspaceSynthPanel key={synthSource} rates={synthRates}
      onRateChange={(key,value)=>setSynthRateState(old=>({source:synthSource,
        rates:{...(old.source===synthSource?old.rates:{synth:"",fixture:""}),[key]:value}}))}/>;

    // Restore a cloud baseline once an authenticated session is available.
    // Never replace an existing imported guest or simulated workspace.
    const hasWorkspace = workspace !== null
    useEffect(() => {
      if (!userId || hasWorkspace || writing) {
        setAutoLoadingCloud(false)
        return
      }
      let cancelled = false
      setAutoLoadingCloud(true)
      setCloudMessage('Loading cloud workspace...')
      void loadCloudPlayerSnapshot().then(snapshot => {
        if (cancelled) return
        loadSnapshot(snapshot, {
          gameVersion: 'cloud',
          compatibilityVersion: 0,
          gameSaveTimestamp: null,
          importedAt: currentImportTimestamp()
        }, true)
        setCloudMessage('Cloud workspace loaded successfully.')
      }).catch(cause => {
        if (!cancelled) setCloudMessage(cause instanceof Error ? cause.message : 'Unable to load cloud workspace.')
      }).finally(() => {
        if (!cancelled) setAutoLoadingCloud(false)
      })
      return () => { cancelled = true }
    }, [userId, hasWorkspace, writing, loadSnapshot])

    async function handleLoadCloudWorkspace() {
      if (!user || loadingCloud || autoLoadingCloud || writing) return
    
      setLoadingCloud(true)
      setCloudMessage('Loading cloud snapshot...')
    
      try {
        const snapshot = await loadCloudPlayerSnapshot()
    
        if (workspace) {
          const confirmed = window.confirm(
            'Loading cloud data will replace the current ' +
            'calculator workspace and discard simulated changes.\n\n' +
            'Continue?'
          )
    
          if (!confirmed) {
            setCloudMessage('Cloud load cancelled.')
            return
          }
        }
    
        loadSnapshot(snapshot, {
          gameVersion: 'cloud',
          compatibilityVersion: 0,
          gameSaveTimestamp: null,
          importedAt: new Date().toISOString()
        })
    
        setCloudMessage('Cloud workspace loaded successfully.')
      } catch (error) {
        setCloudMessage(
          error instanceof Error
            ? `Cloud load failed: ${error.message}`
            : 'Unable to load cloud workspace.'
        )
      } finally {
        setLoadingCloud(false)
      }
    }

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
          guestLogin={
            <Login
              email={email}
              password={password}
              error={error}
              pending={loginPending}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onLogin={handleLogin}
            />
          }

          sections={{
            /**
            * Account access remains available without forcing
            * guests to sign in before using the calculator.
            *
            * Authentication must not silently replace an
            * existing guest workspace.
            */
            overview: (
              <section className="rounded-xl border border-slate-800 bg-[#111827] p-6">
                <h3 className="font-semibold text-white">Guest Workspace</h3>
                <p className="mt-2 text-sm text-slate-400">
                  {workspace
                    ? 'A game save is loaded in your local calculator workspace.'
                    : 'Import a game save from Save Game Import to view your progression.'}
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  You can use the calculator without an account. Log in using the header
                  to access your cloud saves and save history.
                </p>
              </section>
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

            crew: <CrewPanel />,
            synth: synthPanel,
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

  const cloudWorkspaceControls = (
    <section className="rounded-xl border
      border-slate-700 bg-[#111827] p-4">

      <div className="flex flex-wrap items-center
        justify-between gap-4">

        <div>
          <h3 className="font-semibold text-white">
            Calculator Workspace
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            {workspace
              ? 'A calculator workspace is loaded.'
              : autoLoadingCloud ? 'Restoring your saved calculator workspace.' : 'Load your cloud data or import a game save.'}
          </p>
        </div>

        <button
          type="button"
          disabled={loadingCloud || autoLoadingCloud || writing}
          onClick={() => void handleLoadCloudWorkspace()}
          className="rounded bg-cyan-600 px-4 py-2
            text-white disabled:opacity-40"
        >
          {loadingCloud || autoLoadingCloud
            ? 'Loading...'
            : workspace ? 'Reload Cloud Workspace' : 'Load Cloud Workspace'}
        </button>
      </div>

      {cloudMessage && (
        <p role="status" className="mt-3 text-sm
          text-cyan-300">
          {cloudMessage}
        </p>
      )}

      {workspace && (
        <p className="mt-3 text-sm text-slate-400">
          Simulated changes:
          {' '}
          {workspace.hasUnsavedChanges ? 'Yes' : 'No'}
        </p>
      )}

    </section>
  );

  return (
    <AppShell
      key={user.id}
      userEmail={user.email ?? 'Signed in'}
      onSignOut={() => { if (!writeLock.current) void supabase.auth.signOut() }}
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
        
        core: workspace ? (
          <WorkspaceCorePanel userId={user.id} writeGuard={writeGuard} writing={writing}
            workspaceControls={cloudWorkspaceControls} onSaved={regionId => {
              setSavedRegion(regionId);
              setResourceRevision(previous => previous + 1);
              setProgressionRevision(previous => previous + 1);
            }} />
        ) : (
          <div className="min-h-0 min-w-0 flex-1 space-y-4 overflow-auto">
            {cloudWorkspaceControls}
            <div className="rounded-lg border border-slate-700 p-6">
              <h3 className="font-semibold text-white">No calculator workspace loaded</h3>
              <p className="mt-2 text-sm text-slate-400">
                {autoLoadingCloud ? 'Loading your saved workspace…' : 'Import a game save or retry loading your cloud workspace.'}
              </p>
            </div>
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
        crew: <CrewPanel />,
        synth: synthPanel,
      }}
    />
  )
}


