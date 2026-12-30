import { useEffect, useState } from 'react'
import axios from 'axios'
import type Keycloak from 'keycloak-js'
import './App.css'

type Club = {
  idClub: number
  nom: string
  description: string
  categorie: string
  statut: 'ACTIF' | 'INACTIF'
}

type Adhesion = { idAdhesion: number; etudiantId: number; club: Club; statut: string }

type Props = {
  keycloak: Keycloak
}

function App({ keycloak }: Props) {
  const [clubs, setClubs] = useState<Club[]>([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [navOpen, setNavOpen] = useState(false)
  const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8090'
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<Partial<Club> | null>(null)
  const [requests, setRequests] = useState<Adhesion[]>([])
  const [reload, setReload] = useState(0)
  const admin = keycloak.hasRealmRole('ADMIN')
  const visible = clubs.filter(club =>
    (club.nom + ' ' + club.categorie).toLowerCase().includes(query.trim().toLowerCase())
  ).sort((a,b) => a.nom.localeCompare(b.nom, 'fr'))
  const username = keycloak.tokenParsed?.preferred_username ?? 'Visiteur'

  useEffect(() => {
    const controller = new AbortController()

    if (admin) {
      keycloak.updateToken(30).then(() => axios.get<Adhesion[]>(`${apiBaseUrl}/club-service/api/adhesions`, {
        headers: { Authorization: `Bearer ${keycloak.token}` }, signal: controller.signal,
      })).then(({data}) => setRequests(data.filter(item => item.statut === 'EN_ATTENTE')))
        .catch(() => { if (!controller.signal.aborted) setError('Demandes indisponibles. Réessayez.') })
    }
    axios.get<Club[]>(`${apiBaseUrl}/club-service/api/clubs`, {
      signal: controller.signal,
    })
      .then((response) => setClubs(response.data))
      .catch((requestError: unknown) => {
        if (!axios.isCancel(requestError)) {
          setError('Impossible de charger les clubs. Réessayez plus tard.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      })

    return () => controller.abort()
  }, [apiBaseUrl, admin, reload, keycloak])

  async function submit(method: string, path: string, data: unknown, success: string) {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await keycloak.updateToken(30)
      await axios({
        method, url: `${apiBaseUrl}/club-service/api/${path}`, data, timeout: 12000,
        headers: { Authorization: `Bearer ${keycloak.token}` },
      })
      setNotice(success)
      setEditing(null)
      setReload(n => n + 1)
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined
      if (!keycloak.authenticated || status === 401) await keycloak.login()
      else setError(status === 409 ? 'Ce club ou cette demande existe déjà.' :
        status === 403 ? 'Votre profil ne permet pas cette action.' :
        'Action impossible. Vérifiez les informations et réessayez.')
    } finally {
      setBusy(false)
    }
  }

  const joinClub = async (clubId: number) => {
    if (!keycloak.authenticated) {
      await keycloak.login()
      return
    }

    const studentId = keycloak.tokenParsed?.studentId
    if (!studentId) {
      setError('Votre compte Keycloak ne contient aucun identifiant étudiant.')
      return
    }

    await submit('post', 'adhesions', { clubId, etudiantId: studentId }, 'Demande envoyée au responsable du club.')
  }

  return (
    <div onKeyDown={e => { if (e.key === 'Escape') setNavOpen(false) }} className={`app-shell${navOpen ? ' nav-open' : ''}`}>
      <aside className="sidebar">
        <a className="brand" href="#clubs" onClick={() => setNavOpen(false)}>
          <span className="brand-mark">EC</span>
          <span className="brand-text">
            <strong>EduConnect</strong>
            <small>Campus universitaire</small>
          </span>
        </a>

        <nav className="nav" aria-label="Navigation principale">
          <a className="nav-link" href={import.meta.env.VITE_PORTAL_URL ?? 'http://localhost:4200'}>Portail universitaire ↗</a>
          <a
            className="nav-link active"
            href="#clubs"
            onClick={() => setNavOpen(false)}
          >
            <span className="nav-icon" aria-hidden="true">◈</span>
            <span>Clubs universitaires</span>
          </a>
        </nav>

        <div className="sidebar-foot">
          <span className="sidebar-label">Session</span>
          <span className="sidebar-value">{username}</span>
          <span className="sidebar-role">
            {admin ? 'Administration' : keycloak.authenticated ? 'Membre EduConnect' : 'Accès public'}
          </span>
        </div>
      </aside>

      <button
        className="backdrop"
        type="button"
        aria-label="Fermer le menu"
        onClick={() => setNavOpen(false)}
      />

      <div className="main">
        <header className="topbar">
          <button
            className="menu-btn"
            type="button"
            aria-label="Ouvrir le menu"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((open) => !open)}
          >
            ☰
          </button>

          <div className="topbar-title">
            <strong>EduConnect</strong>
            <span>Vie associative</span>
          </div>

          <div className="user">
            <span className="avatar" aria-hidden="true">
              {username.slice(0, 2).toUpperCase()}
            </span>
            <div className="user-text">
              <strong>{username}</strong>
              <small>{admin ? 'Administration' : keycloak.authenticated ? 'Membre EduConnect' : 'Accès public'}</small>
            </div>
            {keycloak.authenticated ? (
              <button
                className="btn btn-ghost btn-sm"
                type="button"
                onClick={() => keycloak.logout()}
              >
                Déconnexion
              </button>
            ) : (
              <button
                className="btn btn-primary btn-sm"
                type="button"
                onClick={() => keycloak.login()}
              >
                Connexion
              </button>
            )}
          </div>
        </header>

        <main className="content">
          <section className="page" id="clubs">
            <div className="page-header">
              <div>
                <h1>Clubs universitaires</h1>
                <p>Découvrez les clubs du campus et faites une demande d’adhésion.</p>
              </div>
            </div>

            <div className="club-tools">
              <input type="search" aria-label="Rechercher un club ou une catégorie" placeholder="Nom ou catégorie" value={query} onChange={e => setQuery(e.target.value)} />
              {admin && <button className="btn btn-primary" onClick={() => setEditing({})}>Créer un club</button>}
            </div>
            {error && <p className="alert alert-error" role="alert">{error} <button className="btn btn-ghost" onClick={() => { setError(''); setReload(n => n + 1) }}>Actualiser</button></p>}
            {admin && editing && (
              <form className="card editor" key={editing.idClub ?? 'new'} onSubmit={event => {
                event.preventDefault()
                const values = Object.fromEntries(new FormData(event.currentTarget))
                const id = editing.idClub
                void submit(id ? 'put' : 'post', id ? `clubs/${id}` : 'clubs', {...editing,...values}, 'Club enregistré.')
              }}>
                <h2>{editing.idClub ? 'Modifier le club' : 'Nouveau club'}</h2>
                <label>Nom<input required maxLength={255} name="nom" defaultValue={editing.nom} /></label>
                <label>Catégorie<input required maxLength={255} name="categorie" defaultValue={editing.categorie} /></label>
                <label>Description<textarea required maxLength={255} name="description" defaultValue={editing.description} /></label>
                <label>Statut<select name="statut" defaultValue={editing.statut ?? 'ACTIF'}><option value="ACTIF">Actif</option><option value="INACTIF">Inactif</option></select></label>
                <div className="club-tools">
                  <button disabled={busy} className="btn btn-primary">Enregistrer</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Annuler</button>
                </div>
              </form>
            )}
            {admin && requests.length > 0 && <section className="card editor">
              <h2>Demandes en attente</h2>
              {requests.map(item => <div className="club-tools" key={item.idAdhesion}>
                <span>{item.club.nom} · Étudiant n° {item.etudiantId}</span>
                {['ACCEPTEE','REFUSEE'].map(statut =>
                  <button key={statut} disabled={busy} className="btn btn-ghost" onClick={() =>
                    submit('patch', `adhesions/${item.idAdhesion}/statut`, {statut}, 'Décision enregistrée.')
                  }>{statut === 'ACCEPTEE' ? 'Accepter' : 'Refuser'}</button>)}
              </div>)}
            </section>}
            {notice && (
              <p className="alert alert-success" role="status">{notice}</p>
            )}

            {isLoading ? (
              <div className="loading-block" role="status">
                <span className="spinner" aria-hidden="true" />
                <span>Chargement des clubs…</span>
              </div>
            ) : clubs.length === 0 && error ? null : visible.length === 0 ? (
              <div className="card empty">
                <strong>Aucun club disponible</strong>
                <span>{query ? 'Essayez un autre nom ou une autre catégorie.' : 'Les clubs apparaîtront ici lorsqu’ils seront publiés.'}</span>
              </div>
            ) : (
              <div className="club-grid" aria-live="polite">
                {visible.map((club) => (
                  <article className="club-card" key={club.idClub}>
                    <span className="badge badge-primary">{club.categorie}</span>
                    <h2>{club.nom}</h2>
                    <p className="club-description">{club.description}</p>
                    <footer>
                      <span className={`badge ${club.statut === 'ACTIF' ? 'badge-success' : 'badge-danger'}`}>
                        {club.statut === 'ACTIF' ? 'Actif' : 'Inactif'}
                      </span>
                      {admin ? <>
                        <button disabled={busy} className="btn btn-ghost btn-sm" onClick={() => setEditing(club)}>Modifier</button>
                        <button disabled={busy} className="btn btn-ghost btn-sm" onClick={() => {
                          if (confirm(`Supprimer le club ${club.nom} et ses adhésions ?`)) void submit('delete', `clubs/${club.idClub}`, undefined, 'Club supprimé.')
                        }}>Supprimer</button>
                      </> : (!keycloak.authenticated || keycloak.tokenParsed?.studentId) && <button
                        className="btn btn-primary btn-sm"
                        type="button"
                        disabled={busy || club.statut !== 'ACTIF'}
                        onClick={() => joinClub(club.idClub)}
                      >
                        Demander à rejoindre
                      </button>}
                    </footer>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}

export default App
