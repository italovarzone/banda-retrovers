'use client'

import { useState, useEffect, useCallback, useRef, createContext, useContext } from 'react'
import {
  Alert, AppBar, Autocomplete, Avatar, Box, BottomNavigation, BottomNavigationAction, Button,
  ButtonBase, Card, CardActionArea, CardActions, CardContent, CardMedia, Checkbox, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Divider, Drawer, Fab, FormControlLabel,
  IconButton, InputAdornment, LinearProgress, List, ListItem, ListItemAvatar, ListItemButton, ListItemIcon,
  ListItemText, Menu, MenuItem, Paper, Skeleton, Snackbar, Stack as MuiStack, Switch, TextField, ToggleButton,
  ToggleButtonGroup, Toolbar, Tooltip, Typography as MuiTypography, useMediaQuery, Fade, Grow,
} from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import AddRounded from '@mui/icons-material/AddRounded'
import AutoAwesomeRounded from '@mui/icons-material/AutoAwesomeRounded'
import BlockRounded from '@mui/icons-material/BlockRounded'
import BoltRounded from '@mui/icons-material/BoltRounded'
import CalendarMonthRounded from '@mui/icons-material/CalendarMonthRounded'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import CheckRounded from '@mui/icons-material/CheckRounded'
import ChevronLeftRounded from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded'
import CloseRounded from '@mui/icons-material/CloseRounded'
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import EditRounded from '@mui/icons-material/EditRounded'
import EventRounded from '@mui/icons-material/EventRounded'
import GroupsRounded from '@mui/icons-material/GroupsRounded'
import ImageRounded from '@mui/icons-material/ImageRounded'
import InsightsRounded from '@mui/icons-material/InsightsRounded'
import KeyRounded from '@mui/icons-material/KeyRounded'
import LibraryMusicRounded from '@mui/icons-material/LibraryMusicRounded'
import LocationOnRounded from '@mui/icons-material/LocationOnRounded'
import LockOpenRounded from '@mui/icons-material/LockOpenRounded'
import LockRounded from '@mui/icons-material/LockRounded'
import LogoutRounded from '@mui/icons-material/LogoutRounded'
import MusicNoteRounded from '@mui/icons-material/MusicNoteRounded'
import PaymentsRounded from '@mui/icons-material/PaymentsRounded'
import RestartAltRounded from '@mui/icons-material/RestartAltRounded'
import StarRounded from '@mui/icons-material/StarRounded'
import StorefrontRounded from '@mui/icons-material/StorefrontRounded'
import SyncRounded from '@mui/icons-material/SyncRounded'
import UploadRounded from '@mui/icons-material/UploadRounded'
import VisibilityOffRounded from '@mui/icons-material/VisibilityOffRounded'
import VisibilityRounded from '@mui/icons-material/VisibilityRounded'
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded'
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded'

const DRAWER_W = 240

// MUI v9 não aceita mais "system props" direto nos componentes: repassa via sx
function Stack({ alignItems, justifyContent, flexWrap, sx, ...props }) {
  return <MuiStack sx={{ alignItems, justifyContent, flexWrap, ...sx }} {...props} />
}
function Typography({ fontWeight, lineHeight, fontStyle, sx, ...props }) {
  return <MuiTypography sx={{ fontWeight, lineHeight, fontStyle, ...sx }} {...props} />
}
const SOFT = '#cbd5e1'

// ─── helpers ──────────────────────────────────────────────────────────────────

// Normaliza qualquer formato legado do campo image para filename puro
// Ex: "/images/bar.png" → "bar.png" | "/api/images/by-name?name=bar.png" → "bar.png"
function normalizeImageName(image) {
  if (!image) return ''
  if (image.startsWith('/images/')) return image.slice('/images/'.length)
  if (image.includes('/by-name?name=')) {
    try { return decodeURIComponent(image.split('?name=')[1]) } catch { return '' }
  }
  return image
}

// Retorna a URL correta para exibir qualquer valor do campo image
function imgSrc(image) {
  if (!image) return null
  if (image.startsWith('http')) return image
  if (/^\/api\/images\/[^?/]+$/.test(image)) return image
  const name = normalizeImageName(image)
  return `/api/images/by-name?name=${encodeURIComponent(name)}`
}

function isoToLocal(iso) {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    const p = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
  } catch { return '' }
}

function fmtDate(iso) {
  if (!iso) return { day: '—', time: '' }
  const d = new Date(iso)
  return {
    day: d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }),
    time: d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + 'h',
  }
}

const stripExt = (name) => String(name || '').replace(/\.[^.]+$/, '')
const fmtBRL0 = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const fmtBRL2 = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })

const EMPTY_SHOW = { id: '', venue: '', city: '', date: '', description: '', link: '', postUrl: '', image: '', valor: '', tipo: '', particular: false }

// ─── feedback global (confirmação + snackbar) ────────────────────────────────

const FeedbackCtx = createContext({ confirm: async () => false, notify: () => {} })
const useFeedback = () => useContext(FeedbackCtx)

function FeedbackProvider({ children }) {
  const [dialog, setDialog] = useState(null)
  const [snack, setSnack] = useState(null)
  const resolver = useRef(null)

  const confirm = useCallback((opts) => new Promise(resolve => {
    resolver.current = resolve
    setDialog(typeof opts === 'string' ? { title: opts } : opts)
  }), [])

  const notify = useCallback((message, severity = 'success') => {
    setSnack({ message, severity, key: Date.now() })
  }, [])

  function close(result) {
    resolver.current?.(result)
    resolver.current = null
    setDialog(null)
  }

  return (
    <FeedbackCtx.Provider value={{ confirm, notify }}>
      {children}
      <Dialog open={!!dialog} onClose={() => close(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>{dialog?.title}</DialogTitle>
        {dialog?.message && (
          <DialogContent><DialogContentText>{dialog.message}</DialogContentText></DialogContent>
        )}
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => close(false)}>Voltar</Button>
          <Button variant="contained" color={dialog?.danger ? 'error' : 'primary'} onClick={() => close(true)}>
            {dialog?.confirmLabel || 'Confirmar'}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        key={snack?.key}
        open={!!snack}
        autoHideDuration={3200}
        onClose={() => setSnack(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        {snack ? <Alert variant="filled" severity={snack.severity} onClose={() => setSnack(null)} sx={{ width: '100%' }}>{snack.message}</Alert> : undefined}
      </Snackbar>
    </FeedbackCtx.Provider>
  )
}

// ─── sheet responsivo (gaveta inferior no celular, diálogo no desktop) ───────

function Sheet({ open, onClose, title, children, actions }) {
  const theme = useTheme()
  const desktop = useMediaQuery(theme.breakpoints.up('md'))

  const header = (
    <Box sx={{ px: 2.5, pt: desktop ? 2.25 : 1, pb: 1.25, flexShrink: 0 }}>
      {!desktop && (
        <Box sx={{ width: 40, height: 4, borderRadius: 2, bgcolor: 'divider', mx: 'auto', mb: 1.5 }} />
      )}
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="h6">{title}</Typography>
        <IconButton onClick={onClose} size="small" aria-label="Fechar"><CloseRounded /></IconButton>
      </Stack>
    </Box>
  )
  const body = <Box sx={{ px: 2.5, pb: actions ? 1 : 3, overflowY: 'auto', flex: 1 }}>{children}</Box>
  const footer = actions && (
    <Box sx={{ px: 2.5, py: 1.75, borderTop: 1, borderColor: 'divider', flexShrink: 0, display: 'flex', gap: 1 }}>
      {actions}
    </Box>
  )

  if (desktop) {
    return (
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { maxHeight: '88vh' } } }}>
        {header}{body}{footer}
      </Dialog>
    )
  }
  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { borderRadius: '20px 20px 0 0', maxHeight: '92dvh', display: 'flex', flexDirection: 'column' } } }}
    >
      {header}{body}{footer}
    </Drawer>
  )
}

function EmptyState({ icon, title, subtitle, action }) {
  return (
    <Fade in>
      <Stack alignItems="center" spacing={1.25} sx={{ py: 8, px: 2, textAlign: 'center', color: 'text.secondary' }}>
        <Avatar sx={{ width: 64, height: 64, bgcolor: t => alpha(t.palette.primary.main, 0.12), color: 'primary.light' }}>
          {icon}
        </Avatar>
        <Typography variant="subtitle1" color="text.primary" fontWeight={700}>{title}</Typography>
        {subtitle && <Typography variant="body2">{subtitle}</Typography>}
        {action}
      </Stack>
    </Fade>
  )
}

function ListSkeleton({ rows = 4, height = 88 }) {
  return (
    <Stack spacing={1.25}>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={height} sx={{ borderRadius: 4 }} />
      ))}
    </Stack>
  )
}

function AddFab({ onClick, label }) {
  return (
    <Fab
      color="primary"
      variant="extended"
      onClick={onClick}
      sx={{
        position: 'fixed',
        right: { xs: 16, md: 32 },
        bottom: { xs: 'calc(72px + env(safe-area-inset-bottom))', md: 32 },
        boxShadow: t => `0 10px 30px ${alpha(t.palette.primary.main, 0.45)}`,
        zIndex: 20,
      }}
    >
      <AddRounded sx={{ mr: 0.75 }} />{label}
    </Fab>
  )
}

// ─── places autocomplete ──────────────────────────────────────────────────────

function PlacesInput({ value, onChangeName, onSelect }) {
  const [options, setOptions] = useState([])
  const [busy, setBusy] = useState(false)
  const timer = useRef(null)

  function search(v) {
    clearTimeout(timer.current)
    if (!v || v.length < 2) { setOptions([]); return }
    setBusy(true)
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/places?q=${encodeURIComponent(v)}`)
        const data = await res.json()
        setOptions(Array.isArray(data) ? data : [])
      } catch { setOptions([]) }
      finally { setBusy(false) }
    }, 420)
  }

  async function pick(place) {
    if (!place || typeof place === 'string') return
    setBusy(true)
    try {
      let details
      if (place.needsDetails) {
        // Google Places: precisa de uma segunda chamada para coordenadas
        const res = await fetch(`/api/places/details?id=${encodeURIComponent(place.id)}`)
        details = await res.json()
        if (details.error) throw new Error(details.error)
      } else {
        // Nominatim: já temos tudo
        details = { name: place.name, city: place.city || '', lat: place.lat, lng: place.lng, link: place.link }
      }
      onSelect(details)
    } catch (err) {
      console.error('PlacesInput pick error', err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Autocomplete
      freeSolo
      options={options}
      filterOptions={x => x}
      inputValue={value || ''}
      onInputChange={(_, v, reason) => {
        if (reason === 'reset') return
        onChangeName(v)
        search(v)
      }}
      onChange={(_, v) => pick(v)}
      getOptionLabel={o => (typeof o === 'string' ? o : o.name || '')}
      renderOption={(props, o) => {
        const { key, ...rest } = props
        return (
          <li key={o.id || key} {...rest}>
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
              <LocationOnRounded fontSize="small" color="primary" />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" fontWeight={700} noWrap>{o.name}</Typography>
                <Typography variant="caption" color="text.secondary" noWrap component="div">{o.address}</Typography>
              </Box>
            </Stack>
          </li>
        )
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Local / Venue"
          required
          placeholder="Busque pelo nome do bar ou local"
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.InputProps,
              ...params.slotProps?.input,
              endAdornment: (
                <>
                  {busy && <CircularProgress size={18} sx={{ mr: 1 }} />}
                  {params.InputProps?.endAdornment ?? params.slotProps?.input?.endAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  )
}

// ─── image picker ─────────────────────────────────────────────────────────────

function ImagePicker({ open, onClose, onSelect, current }) {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    setLoading(true)
    fetch('/api/images')
      .then(r => r.json())
      .then(d => setImages(Array.isArray(d) ? d : []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [open])

  return (
    <Sheet open={open} onClose={onClose} title="Selecionar imagem">
      {loading && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.25 }}>
          {[0, 1, 2, 3].map(i => <Skeleton key={i} variant="rounded" sx={{ aspectRatio: '4/3', height: 'auto', borderRadius: 3 }} />)}
        </Box>
      )}
      {!loading && images.length === 0 && (
        <EmptyState icon={<ImageRounded />} title="Nenhuma imagem cadastrada" subtitle="Cadastre um bar na aba Bares." />
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)' }, gap: 1.25, pt: 0.5 }}>
        {images.map(img => {
          const sel = normalizeImageName(current) === img.name
          return (
            <ButtonBase
              key={img.id || img.name}
              onClick={() => { onSelect(img.name); onClose() }}
              sx={{
                position: 'relative', aspectRatio: '4/3', borderRadius: 3, overflow: 'hidden',
                outline: 2, outlineColor: sel ? 'primary.main' : 'transparent', outlineOffset: 2,
                transition: 'transform .2s', '&:hover': { transform: 'scale(1.02)' },
              }}
            >
              <Box component="img" src={img.src} alt={img.name} loading="lazy" sx={{ width: 1, height: 1, objectFit: 'cover' }} />
              <Box sx={{ position: 'absolute', inset: 'auto 0 0 0', p: 1, pt: 3, background: 'linear-gradient(transparent, rgba(0,0,0,.8))', textAlign: 'left' }}>
                <Typography variant="caption" fontWeight={700} color="#fff" noWrap component="div">{stripExt(img.name)}</Typography>
              </Box>
              {sel && (
                <Avatar sx={{ position: 'absolute', top: 6, right: 6, width: 24, height: 24, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
                  <CheckRounded sx={{ fontSize: 16 }} />
                </Avatar>
              )}
            </ButtonBase>
          )
        })}
      </Box>
    </Sheet>
  )
}

// ─── show form ────────────────────────────────────────────────────────────────

function ShowForm({ open, onClose, editing, onSaved }) {
  const { notify } = useFeedback()
  const [form, setForm] = useState(EMPTY_SHOW)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [generating, setGenerating] = useState(false)

  async function generateDescription() {
    setGenerating(true)
    setError('')
    try {
      const res = await fetch('/api/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ venue: form.venue, city: form.city, date: form.date }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao gerar')
      setForm(p => ({ ...p, description: data.description }))
    } catch (e) { setError(e.message) }
    finally { setGenerating(false) }
  }

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(editing
      ? { id: editing.id, venue: editing.venue || '', city: editing.city || '', date: isoToLocal(editing.date), description: editing.description || '', link: editing.link || '', postUrl: editing.postUrl || '', image: editing.image || '', valor: editing.valor ? String(editing.valor) : '', tipo: editing.tipo || '', particular: !!editing.particular }
      : EMPTY_SHOW)
  }, [open, editing])

  const set = (k) => (v) => setForm(p => ({ ...p, [k]: v }))

  async function submit(e) {
    e?.preventDefault()
    setLoading(true)
    setError('')
    try {
      const body = { ...form, date: form.date ? new Date(form.date).toISOString() : '' }
      if (!body.id) delete body.id
      const res = await fetch('/api/shows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar')
      notify(editing ? 'Show atualizado!' : 'Show criado!')
      onSaved()
      onClose()
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <>
      <Sheet
        open={open && !pickerOpen}
        onClose={onClose}
        title={editing ? 'Editar show' : 'Novo show'}
        actions={
          <>
            <Button color="inherit" onClick={onClose}>Cancelar</Button>
            <Button type="submit" form="show-form" variant="contained" fullWidth disabled={loading}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <CheckRounded />}>
              {loading ? 'Salvando...' : editing ? 'Salvar alterações' : 'Criar show'}
            </Button>
          </>
        }
      >
        <Box component="form" id="show-form" onSubmit={submit}>
          <Stack spacing={2.25} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}

            <FormControlLabel
              control={<Switch checked={form.particular} onChange={e => set('particular')(e.target.checked)} />}
              label={
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <LockRounded fontSize="small" color={form.particular ? 'primary' : 'disabled'} />
                  <span>Evento particular <Typography component="span" variant="caption" color="text.secondary">(não aparece no site)</Typography></span>
                </Stack>
              }
            />

            {form.particular
              ? <TextField label="Local / Venue" required value={form.venue} onChange={e => set('venue')(e.target.value)} placeholder="Nome do local ou evento" />
              : <PlacesInput
                  key={editing?.id ?? 'new'}
                  value={form.venue}
                  onChangeName={set('venue')}
                  onSelect={({ name, city, lat, lng, link }) =>
                    setForm(p => ({ ...p, venue: name, city, link, location: { lat, lng, address: name } }))
                  }
                />
            }

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField label="Cidade" required value={form.city} onChange={e => set('city')(e.target.value)} />
              <TextField label="Data e hora" type="datetime-local" required value={form.date}
                onChange={e => set('date')(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
            </Stack>

            {/* imagem */}
            <Box>
              <Typography variant="overline" color="text.secondary">Imagem</Typography>
              <Card sx={{ mt: 0.5 }}>
                <CardActionArea onClick={() => setPickerOpen(true)} sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', gap: 1.5, p: form.image ? 0 : 1.75 }}>
                  {form.image ? (
                    <>
                      <CardMedia component="img" image={imgSrc(form.image)} alt="" sx={{ width: 88, height: 64, objectFit: 'cover' }} />
                      <Typography color="primary.light" fontWeight={700} noWrap sx={{ flex: 1 }}>{stripExt(form.image)}</Typography>
                    </>
                  ) : (
                    <>
                      <ImageRounded color="disabled" />
                      <Typography color="text.secondary" sx={{ flex: 1 }}>Toque para selecionar...</Typography>
                    </>
                  )}
                  <ChevronRightRounded color="disabled" sx={{ mr: 1.5 }} />
                </CardActionArea>
              </Card>
              {form.image && (
                <Button size="small" color="inherit" sx={{ mt: 0.5, color: 'text.secondary' }} onClick={() => set('image')('')}>
                  Remover imagem
                </Button>
              )}
            </Box>

            {/* tipo */}
            <Box>
              <Typography variant="overline" color="text.secondary">Tipo de show</Typography>
              <ToggleButtonGroup
                exclusive fullWidth color="primary" value={form.tipo || null}
                onChange={(_, v) => set('tipo')(v || '')}
                sx={{ mt: 0.5 }}
              >
                <ToggleButton value="eletrico"><BoltRounded sx={{ mr: 0.75 }} />Elétrico</ToggleButton>
                <ToggleButton value="acustico"><MusicNoteRounded sx={{ mr: 0.75 }} />Acústico</ToggleButton>
              </ToggleButtonGroup>
            </Box>

            <TextField
              label="Valor" type="number" value={form.valor} onChange={e => set('valor')(e.target.value)} placeholder="0"
              slotProps={{ input: { startAdornment: <InputAdornment position="start">R$</InputAdornment> }, htmlInput: { min: 0, step: 'any' } }}
            />

            <Box sx={{ position: 'relative' }}>
              <TextField label="Descrição" multiline minRows={5} value={form.description} onChange={e => set('description')(e.target.value)}
                slotProps={{ htmlInput: { style: { paddingBottom: 36 } } }} />
              <Button
                size="small" variant="outlined" onClick={generateDescription} disabled={generating}
                startIcon={generating ? <CircularProgress size={14} color="inherit" /> : <AutoAwesomeRounded />}
                sx={{ position: 'absolute', right: 10, bottom: 10, bgcolor: 'background.paper' }}
              >
                {generating ? 'Gerando...' : 'Gerar com IA'}
              </Button>
            </Box>

            <TextField label="Link do mapa (Google Maps)" value={form.link} onChange={e => set('link')(e.target.value)} />
            <TextField label="Link do post (Instagram)" value={form.postUrl} onChange={e => set('postUrl')(e.target.value)} />
          </Stack>
        </Box>
      </Sheet>

      <ImagePicker open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={set('image')} current={form.image} />
    </>
  )
}

// ─── shows tab ────────────────────────────────────────────────────────────────

function relativeTimeLabel(showDate, now) {
  const sd = new Date(showDate.getFullYear(), showDate.getMonth(), showDate.getDate())
  const nd = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((sd - nd) / 86400000)

  if (days === 0) return { label: 'Hoje!', color: 'success' }
  if (days === 1) return { label: 'Amanhã', color: 'primary' }
  if (days === 2) return { label: 'Daqui 2 dias', color: 'primary' }
  if (days > 2 && days < 7) return { label: `Daqui ${days} dias`, color: 'primary' }
  if (days === 7) return { label: 'Daqui uma semana', color: 'default' }
  if (days < 14) return { label: `Daqui ${days} dias`, color: 'default' }
  if (days === 14) return { label: 'Daqui 2 semanas', color: 'default' }
  if (days < 60) return { label: `Daqui ${Math.round(days / 7)} semanas`, color: 'default' }
  const m = Math.round(days / 30)
  return { label: `Daqui ${m} ${m === 1 ? 'mês' : 'meses'}`, color: 'default' }
}

function pastTimeLabel(showDate, now) {
  const sd = new Date(showDate.getFullYear(), showDate.getMonth(), showDate.getDate())
  const nd = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((nd - sd) / 86400000)

  if (days === 0) return 'Hoje'
  if (days === 1) return 'Ontem'
  if (days < 7) return `${days} dias atrás`
  if (days < 14) return 'Uma semana atrás'
  if (days < 60) return `${Math.round(days / 7)} semanas atrás`
  const m = Math.round(days / 30)
  return `${m} ${m === 1 ? 'mês' : 'meses'} atrás`
}

function ShowCard({ show, isNext, now, index, onOpenMenu }) {
  const d = new Date(show.date)
  const past = d < now
  const dim = past || show.cancelado
  const { day, time } = fmtDate(show.date)
  const rel = past ? { label: pastTimeLabel(d, now), color: 'default' } : relativeTimeLabel(d, now)

  return (
    <Grow in timeout={300 + Math.min(index, 8) * 60}>
      <Card
        sx={{
          position: 'relative',
          borderColor: isNext && !show.cancelado ? 'primary.main' : show.cancelado ? t => alpha(t.palette.error.main, 0.35) : 'divider',
          bgcolor: isNext && !show.cancelado ? t => alpha(t.palette.primary.main, 0.06) : 'background.paper',
          transition: 'transform .2s, border-color .2s',
          '&:hover': { transform: 'translateY(-2px)' },
        }}
      >
        <CardActionArea onClick={e => onOpenMenu(e.currentTarget, show)} sx={{ p: 1.75 }}>
          <Stack direction="row" spacing={1.75} alignItems="center">
            {show.image ? (
              <Avatar variant="rounded" src={imgSrc(show.image)} sx={{ width: 64, height: 64, borderRadius: '14px', filter: dim ? 'grayscale(.6) brightness(.7)' : 'none' }} />
            ) : (
              <Avatar variant="rounded" sx={{
                width: 64, height: 64, borderRadius: '14px', flexDirection: 'column',
                bgcolor: t => dim ? t.palette.action.hover : alpha(t.palette.primary.main, 0.14),
                color: dim ? 'text.secondary' : 'primary.light',
              }}>
                <Typography variant="caption" fontWeight={700} sx={{ textTransform: 'uppercase', lineHeight: 1 }}>
                  {d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                </Typography>
                <Typography variant="h6" lineHeight={1.1}>{String(d.getDate()).padStart(2, '0')}</Typography>
              </Avatar>
            )}

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }} useFlexGap flexWrap="wrap">
                {show.cancelado
                  ? <Chip size="small" color="error" variant="outlined" icon={<BlockRounded />} label="Cancelado" />
                  : isNext
                    ? <Chip size="small" color="primary" icon={<StarRounded />} label="Próximo show" />
                    : <Chip size="small" color={rel.color} variant="outlined" label={rel.label} />}
              </Stack>
              <Typography fontWeight={800} noWrap sx={{ textDecoration: show.cancelado ? 'line-through' : 'none', color: dim ? 'text.secondary' : 'text.primary' }}>
                {show.venue}
              </Typography>
              <Stack direction="row" spacing={1.5} sx={{ color: 'text.secondary', mt: 0.25 }} useFlexGap flexWrap="wrap">
                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ minWidth: 0 }}>
                  <LocationOnRounded sx={{ fontSize: 15 }} />
                  <Typography variant="caption" noWrap>{show.city}</Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <EventRounded sx={{ fontSize: 15 }} />
                  <Typography variant="caption">{day.charAt(0).toUpperCase() + day.slice(1)} · {time}</Typography>
                </Stack>
              </Stack>
              {(show.tipo || show.valor > 0 || show.particular) && (
                <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 1 }} useFlexGap flexWrap="wrap">
                  {show.particular && <Chip size="small" icon={<LockRounded />} label="Particular" />}
                  {show.tipo && (
                    <Chip size="small" variant="outlined" color="primary"
                      icon={show.tipo === 'eletrico' ? <BoltRounded /> : <MusicNoteRounded />}
                      label={show.tipo === 'eletrico' ? 'Elétrico' : 'Acústico'} />
                  )}
                  {show.valor > 0 && (
                    <Typography variant="body2" fontWeight={800} color="success.main">{fmtBRL0(show.valor)}</Typography>
                  )}
                </Stack>
              )}
            </Box>
          </Stack>
        </CardActionArea>
      </Card>
    </Grow>
  )
}

function ShowsTab() {
  const { confirm, notify } = useFeedback()
  const [shows, setShows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('upcoming')
  const [paymentShow, setPaymentShow] = useState(null)
  const [menu, setMenu] = useState(null) // { anchor, show }

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/shows')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setShows(data)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function handleDelete(id) {
    const ok = await confirm({ title: 'Deletar este show?', message: 'Esta ação não pode ser desfeita.', confirmLabel: 'Deletar', danger: true })
    if (!ok) return
    try {
      const res = await fetch(`/api/shows?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Erro ao deletar')
      setShows(p => p.filter(s => s.id !== id))
      notify('Show deletado.')
    } catch (e) { setError(e.message) }
  }

  async function handleCancel(show) {
    const undo = show.cancelado
    const ok = await confirm(undo
      ? { title: 'Reativar este show?', confirmLabel: 'Reativar' }
      : { title: 'Cancelar este show?', message: 'Ele continuará na lista como cancelado.', confirmLabel: 'Cancelar show', danger: true })
    if (!ok) return
    try {
      const res = await fetch('/api/shows', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: show.id, cancelado: !undo }),
      })
      if (!res.ok) throw new Error('Erro ao atualizar')
      const updated = await res.json()
      setShows(p => p.map(s => s.id === show.id ? updated : s))
      notify(undo ? 'Show reativado.' : 'Show cancelado.')
    } catch (e) { setError(e.message) }
  }

  const now = new Date()
  const upcoming = shows.filter(s => !s.cancelado && new Date(s.date) >= now).sort((a, b) => new Date(a.date) - new Date(b.date))
  const past = shows.filter(s => !s.cancelado && new Date(s.date) < now).sort((a, b) => new Date(b.date) - new Date(a.date))
  const cancelados = shows.filter(s => s.cancelado).sort((a, b) => new Date(b.date) - new Date(a.date))

  const filtered =
    filter === 'upcoming' ? upcoming :
    filter === 'past' ? past :
    filter === 'cancelados' ? cancelados :
    [...upcoming, ...past]

  const FILTERS = [
    { id: 'upcoming', label: 'Próximos', count: upcoming.length },
    { id: 'past', label: 'Passados', count: past.length },
    { id: 'cancelados', label: 'Cancelados', count: cancelados.length },
    { id: 'all', label: 'Todos' },
  ]

  const ms = menu?.show
  function act(fn) { setMenu(null); fn() }

  return (
    <Box sx={{ pb: 12 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {!loading && shows.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ mb: 2, overflowX: 'auto', pb: 0.5 }}>
          {FILTERS.map(f => (
            <Chip
              key={f.id}
              clickable
              color={filter === f.id ? 'primary' : 'default'}
              variant={filter === f.id ? 'filled' : 'outlined'}
              onClick={() => setFilter(f.id)}
              label={f.count !== undefined ? `${f.label} · ${f.count}` : f.label}
            />
          ))}
        </Stack>
      )}

      {loading && <ListSkeleton />}

      {!loading && shows.length === 0 && (
        <EmptyState icon={<LibraryMusicRounded fontSize="large" />} title="Nenhum show cadastrado" subtitle="Toque em “Novo show” para adicionar." />
      )}

      {!loading && filtered.length === 0 && shows.length > 0 && (
        <Typography align="center" color="text.secondary" sx={{ py: 4 }} variant="body2">Nenhum show nessa categoria.</Typography>
      )}

      {!loading && filtered.length > 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
          Toque em um show para ver as ações.
        </Typography>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 1.25 }}>
        {filtered.map((show, idx) => {
          const isNext = new Date(show.date) >= now && idx === 0 && filter !== 'past' && !show.cancelado
          return <ShowCard key={show.id} show={show} isNext={isNext} now={now} index={idx} onOpenMenu={(anchor, s) => setMenu({ anchor, show: s })} />
        })}
      </Box>

      <Menu
        anchorEl={menu?.anchor}
        open={!!menu}
        onClose={() => setMenu(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 210 } } }}
      >
        {ms && [
          <MenuItem key="edit" onClick={() => act(() => { setEditing(ms); setFormOpen(true) })}>
            <ListItemIcon><EditRounded fontSize="small" color="primary" /></ListItemIcon>Editar
          </MenuItem>,
          ms.valor > 0 && (
            <MenuItem key="pay" onClick={() => act(() => setPaymentShow(ms))}>
              <ListItemIcon><PaymentsRounded fontSize="small" color="success" /></ListItemIcon>Pagamento (PIX)
            </MenuItem>
          ),
          <MenuItem key="cancel" onClick={() => act(() => handleCancel(ms))}>
            <ListItemIcon>{ms.cancelado ? <RestartAltRounded fontSize="small" color="success" /> : <BlockRounded fontSize="small" />}</ListItemIcon>
            {ms.cancelado ? 'Reativar' : 'Cancelar show'}
          </MenuItem>,
          <Divider key="div" />,
          <MenuItem key="delete" onClick={() => act(() => handleDelete(ms.id))} sx={{ color: 'error.main' }}>
            <ListItemIcon><DeleteOutlineRounded fontSize="small" color="error" /></ListItemIcon>Deletar
          </MenuItem>,
        ]}
      </Menu>

      <AddFab label="Novo show" onClick={() => { setEditing(null); setFormOpen(true) }} />

      <ShowForm open={formOpen} onClose={() => setFormOpen(false)} editing={editing} onSaved={load} />
      <PaymentSheet open={!!paymentShow} onClose={() => setPaymentShow(null)} show={paymentShow} />
    </Box>
  )
}

// ─── bares tab ────────────────────────────────────────────────────────────────

function FilePickerButton({ file, onChange, required, label }) {
  return (
    <Button component="label" variant="outlined" fullWidth startIcon={<UploadRounded />} sx={{ py: 1.5, borderStyle: 'dashed', justifyContent: 'flex-start' }}>
      <Typography noWrap sx={{ flex: 1, textAlign: 'left' }}>{file ? file.name : label}</Typography>
      <input hidden type="file" accept="image/*" required={required}
        onChange={e => onChange(e.target.files[0] || null)} />
    </Button>
  )
}

function BaresTab() {
  const { confirm, notify } = useFeedback()
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // create
  const [createOpen, setCreateOpen] = useState(false)
  const [barName, setBarName] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)

  // edit
  const [editOpen, setEditOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [editName, setEditName] = useState('')
  const [editFile, setEditFile] = useState(null)
  const [editPreview, setEditPreview] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/images')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
      setImages(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(`Erro ao carregar imagens: ${e.message}`)
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() { setError(''); setBarName(''); setFile(null); setPreview(null); setCreateOpen(true) }

  function openEdit(img) {
    setEditing(img)
    setEditName(stripExt(img.name))
    setEditFile(null)
    setEditPreview(null)
    setError('')
    setEditOpen(true)
  }

  async function handleUpload(e) {
    e.preventDefault()
    if (!barName.trim() || !file) return
    setSaving(true); setError('')
    try {
      const fd = new FormData()
      fd.append('name', barName.trim())
      fd.append('file', file)
      const res = await fetch('/api/images', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao enviar')
      notify(`"${stripExt(data.name)}" cadastrado!`)
      setBarName(''); setFile(null); setPreview(null)
      setCreateOpen(false)
      await load()
    } catch (e) { setError(e.message) }
    finally { setSaving(false) }
  }

  async function handleEdit(e) {
    e.preventDefault()
    if (!editName.trim()) return
    setSaving(true); setError('')
    try {
      const fd = new FormData()
      fd.append('oldName', editing.name)
      fd.append('newName', editName.trim())
      if (editFile) fd.append('file', editFile)
      const res = await fetch('/api/images', { method: 'PUT', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao editar')
      notify(`"${stripExt(data.name)}" atualizado!`)
      setEditOpen(false)
      await load()
    } catch (e) { setError(e.message) }
    finally { setSaving(false) }
  }

  async function handleDelete(img) {
    const ok = await confirm({ title: `Deletar "${stripExt(img.name)}"?`, message: 'A imagem será removida permanentemente.', confirmLabel: 'Deletar', danger: true })
    if (!ok) return
    setError('')
    try {
      const params = img.local !== false
        ? `name=${encodeURIComponent(img.name)}`
        : `id=${encodeURIComponent(img.id)}&name=${encodeURIComponent(img.name)}`
      const res = await fetch(`/api/images?${params}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao deletar')
      setImages(p => p.filter(i => i.name !== img.name))
      notify(`"${stripExt(img.name)}" removido.`)
    } catch (e) { setError(e.message) }
  }

  const grid = { display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 1.5 }

  return (
    <Box sx={{ pb: 12 }}>
      {error && !createOpen && !editOpen && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {loading && (
        <Box sx={grid}>
          {[0, 1, 2, 3].map(i => <Skeleton key={i} variant="rounded" height={200} sx={{ borderRadius: 4 }} />)}
        </Box>
      )}

      {!loading && images.length === 0 && (
        <EmptyState icon={<StorefrontRounded fontSize="large" />} title="Nenhum bar cadastrado ainda" subtitle="Toque em “Novo bar” para adicionar." />
      )}

      {!loading && (
        <Box sx={grid}>
          {images.map((img, i) => (
            <Grow in key={img.name} timeout={300 + Math.min(i, 8) * 60}>
              <Card sx={{ display: 'flex', flexDirection: 'column', transition: 'transform .2s', '&:hover': { transform: 'translateY(-3px)' } }}>
                <CardMedia component="img" image={img.src} alt={img.name} loading="lazy" sx={{ aspectRatio: '4/3', objectFit: 'cover' }} />
                <CardContent sx={{ py: 1.25, px: 1.5, flex: 1 }}>
                  <Typography variant="body2" fontWeight={700} noWrap>{stripExt(img.name)}</Typography>
                </CardContent>
                <Divider />
                <CardActions sx={{ justifyContent: 'space-between', px: 1 }}>
                  <Button size="small" startIcon={<EditRounded />} onClick={() => openEdit(img)}>Editar</Button>
                  <Tooltip title="Deletar">
                    <IconButton size="small" color="error" onClick={() => handleDelete(img)}><DeleteOutlineRounded fontSize="small" /></IconButton>
                  </Tooltip>
                </CardActions>
              </Card>
            </Grow>
          ))}
        </Box>
      )}

      <AddFab label="Novo bar" onClick={openCreate} />

      {/* criar */}
      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Cadastrar bar"
        actions={
          <>
            <Button color="inherit" onClick={() => setCreateOpen(false)}>Cancelar</Button>
            <Button type="submit" form="bar-create" variant="contained" fullWidth disabled={saving || !barName.trim() || !file}
              startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <CheckRounded />}>
              {saving ? 'Enviando...' : 'Cadastrar bar'}
            </Button>
          </>
        }
      >
        <Box component="form" id="bar-create" onSubmit={handleUpload}>
          <Stack spacing={2.25} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Nome do bar" required value={barName} onChange={e => setBarName(e.target.value)} placeholder="Ex: Bar do Zé" />
            <FilePickerButton file={file} required label="Escolher foto do bar *"
              onChange={f => { setFile(f); setPreview(f ? URL.createObjectURL(f) : null) }} />
            {preview && <Box component="img" src={preview} alt="Prévia" sx={{ width: 1, maxHeight: 220, objectFit: 'cover', borderRadius: 3 }} />}
          </Stack>
        </Box>
      </Sheet>

      {/* editar */}
      <Sheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Editar bar"
        actions={
          <>
            <Button color="inherit" onClick={() => setEditOpen(false)}>Cancelar</Button>
            <Button type="submit" form="bar-edit" variant="contained" fullWidth disabled={saving || !editName.trim()}
              startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <CheckRounded />}>
              {saving ? 'Salvando...' : 'Salvar'}
            </Button>
          </>
        }
      >
        <Box component="form" id="bar-edit" onSubmit={handleEdit}>
          <Stack spacing={2.25} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Nome do bar" required value={editName} onChange={e => setEditName(e.target.value)} />
            <FilePickerButton file={editFile} label="Trocar foto (opcional)"
              onChange={f => { setEditFile(f); setEditPreview(f ? URL.createObjectURL(f) : null) }} />
            {(editPreview || editing) && (
              <Box component="img" src={editPreview || editing.src} alt="Prévia" sx={{ width: 1, maxHeight: 200, objectFit: 'cover', borderRadius: 3, border: 1, borderColor: 'divider' }} />
            )}
          </Stack>
        </Box>
      </Sheet>
    </Box>
  )
}

// ─── login ────────────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Credenciais inválidas')
      onLogin()
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <Box sx={{
      minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2.5,
      background: t => `radial-gradient(60% 50% at 50% 0%, ${alpha(t.palette.primary.main, 0.18)}, transparent 70%), ${t.palette.background.default}`,
    }}>
      <Grow in>
        <Box sx={{ width: 1, maxWidth: 380 }}>
          <Stack alignItems="center" spacing={1.25} sx={{ mb: 3 }}>
            <Avatar src="/logo.png" alt="Retrôvers" variant="rounded" sx={{ width: 72, height: 72, borderRadius: '18px', boxShadow: t => `0 10px 40px ${alpha(t.palette.primary.main, 0.35)}` }} />
            <Typography variant="h5">Painel Retrôvers</Typography>
            <Typography variant="body2" color="text.secondary">Entre para gerenciar shows e bares</Typography>
          </Stack>
          <Card sx={{ p: 3 }}>
            <Box component="form" onSubmit={submit}>
              <Stack spacing={2.25}>
                {error && <Alert severity="error">{error}</Alert>}
                <TextField label="Usuário" required autoComplete="username" value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} />
                <TextField
                  label="Senha" required autoComplete="current-password" type={show ? 'text' : 'password'}
                  value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShow(s => !s)} edge="end" aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}>
                            {show ? <VisibilityOffRounded /> : <VisibilityRounded />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                <Button type="submit" variant="contained" size="large" disabled={loading}
                  startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}>
                  {loading ? 'Entrando...' : 'Entrar'}
                </Button>
              </Stack>
            </Box>
          </Card>
        </Box>
      </Grow>
    </Box>
  )
}

// ─── members sheet ────────────────────────────────────────────────────────────

const EMPTY_MEMBER = { id: '', name: '', pixKey: '', city: '' }
const initials = n => String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()

function MembersSheet({ open, onClose }) {
  const { confirm, notify } = useFeedback()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(null) // null = lista
  const [form, setForm] = useState(EMPTY_MEMBER)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const setF = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  useEffect(() => {
    if (!open) return
    setLoading(true)
    setEditing(null)
    setError('')
    fetch('/api/members')
      .then(r => r.json())
      .then(d => setMembers(Array.isArray(d) ? d : []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [open])

  function openNew() { setForm(EMPTY_MEMBER); setEditing('new') }
  function openEdit(m) { setForm({ ...m }); setEditing(m.id) }

  async function save(e) {
    e.preventDefault()
    setSaving(true); setError('')
    try {
      const res = await fetch('/api/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar')
      if (form.id) setMembers(p => p.map(m => m.id === form.id ? data : m))
      else setMembers(p => [...p, data].sort((a, b) => a.name.localeCompare(b.name)))
      notify('Integrante salvo!')
      setEditing(null)
    } catch (e) { setError(e.message) }
    finally { setSaving(false) }
  }

  async function del(m) {
    const ok = await confirm({ title: `Remover ${m.name}?`, confirmLabel: 'Remover', danger: true })
    if (!ok) return
    await fetch(`/api/members?id=${m.id}`, { method: 'DELETE' })
    setMembers(p => p.filter(x => x.id !== m.id))
    notify(`${m.name} removido.`)
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? (editing === 'new' ? 'Novo integrante' : 'Editar integrante') : 'Integrantes'}
      actions={editing ? (
        <>
          <Button color="inherit" onClick={() => setEditing(null)}>Voltar</Button>
          <Button type="submit" form="member-form" variant="contained" fullWidth disabled={saving}
            startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <CheckRounded />}>
            {saving ? 'Salvando...' : 'Salvar'}
          </Button>
        </>
      ) : (
        <Button variant="outlined" fullWidth startIcon={<AddRounded />} onClick={openNew}>Adicionar integrante</Button>
      )}
    >
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {editing ? (
        <Box component="form" id="member-form" onSubmit={save}>
          <Stack spacing={2.25} sx={{ pt: 1 }}>
            <TextField label="Nome" required value={form.name} onChange={setF('name')} />
            <TextField label="Chave PIX" helperText="CPF, e-mail, telefone ou chave aleatória" value={form.pixKey} onChange={setF('pixKey')}
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><KeyRounded fontSize="small" /></InputAdornment> } }} />
            <TextField label="Cidade" value={form.city} onChange={setF('city')}
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><LocationOnRounded fontSize="small" /></InputAdornment> } }} />
          </Stack>
        </Box>
      ) : (
        <>
          {loading && <ListSkeleton rows={3} height={64} />}
          {!loading && members.length === 0 && (
            <EmptyState icon={<GroupsRounded />} title="Nenhum integrante cadastrado" />
          )}
          <List disablePadding>
            {members.map(m => (
              <ListItem
                key={m.id}
                disablePadding
                sx={{ mb: 1, border: 1, borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}
                secondaryAction={
                  <Tooltip title="Remover">
                    <IconButton edge="end" color="error" onClick={() => del(m)}><DeleteOutlineRounded /></IconButton>
                  </Tooltip>
                }
              >
                <ListItemButton onClick={() => openEdit(m)} sx={{ pr: 7 }}>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 800 }}>{initials(m.name)}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={<Typography fontWeight={700}>{m.name}</Typography>}
                    secondary={[m.pixKey && `PIX: ${m.pixKey}`, m.city].filter(Boolean).join(' · ') || 'Sem chave PIX'}
                    slotProps={{ secondary: { noWrap: true } }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </>
      )}
    </Sheet>
  )
}

// ─── payment sheet ────────────────────────────────────────────────────────────

function PaymentSheet({ open, onClose, show }) {
  const { notify } = useFeedback()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState([])
  const [splits, setSplits] = useState({})
  const [locked, setLocked] = useState(new Set()) // ids com valor fixado manualmente
  const [copied, setCopied] = useState(null)
  const [pixInfo, setPixInfo] = useState({})

  const total = show?.valor || 0

  // Distribui igualmente entre ids, respeitando os travados
  function buildEqualSplits(ids, currentSplits, lockedSet) {
    const free = ids.filter(id => !lockedSet.has(id))
    const fixed = ids.filter(id => lockedSet.has(id))
    const usedByFixed = fixed.reduce((acc, id) => acc + (parseFloat(currentSplits[id]) || 0), 0)
    const remaining = parseFloat((total - usedByFixed).toFixed(2))
    const map = { ...currentSplits }
    if (free.length === 0) return map
    const each = parseFloat((remaining / free.length).toFixed(2))
    free.forEach((id, i) => {
      map[id] = String(i === free.length - 1
        ? parseFloat((remaining - each * (free.length - 1)).toFixed(2))
        : each)
    })
    return map
  }

  useEffect(() => {
    if (!open) { setSelected([]); setSplits({}); setLocked(new Set()); setCopied(null); setPixInfo({}); return }
    setLoading(true)
    fetch('/api/members')
      .then(r => r.json())
      .then(d => {
        const list = Array.isArray(d) ? d : []
        setMembers(list)
        const ids = list.map(m => m.id)
        setSelected(ids)
        setLocked(new Set())
        setSplits(buildEqualSplits(ids, {}, new Set()))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, total])

  function toggleMember(id) {
    const next = selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]
    setSelected(next)
    const nextLocked = new Set([...locked].filter(x => next.includes(x)))
    setLocked(nextLocked)
    setSplits(p => buildEqualSplits(next, p, nextLocked))
  }

  // "Redistribuir igual" — zera todos os travamentos
  function redistributeEqual() {
    setLocked(new Set())
    setSplits(buildEqualSplits(selected, {}, new Set()))
  }

  function unlock(id) {
    const next = new Set(locked); next.delete(id); setLocked(next)
    setSplits(p => buildEqualSplits(selected, p, next))
  }

  // Ajuste manual: trava o integrante e redistribui o restante
  function setAmount(id, val) {
    const nextSplits = { ...splits, [id]: val }
    const nextLocked = new Set(locked).add(id)
    setLocked(nextLocked)
    const num = parseFloat(val)
    if (!isNaN(num) && val !== '' && val !== '-') setSplits(buildEqualSplits(selected, nextSplits, nextLocked))
    else setSplits(nextSplits)
  }

  const splitSum = selected.reduce((acc, id) => acc + (parseFloat(splits[id]) || 0), 0)
  const remainder = parseFloat((total - splitSum).toFixed(2))
  const balanced = Math.abs(remainder) < 0.01

  async function copyPix(member) {
    const amount = parseFloat(splits[member.id]) || 0
    if (!member.pixKey) { notify('Integrante sem chave PIX cadastrada.', 'warning'); return }
    try {
      const res = await fetch('/api/pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pixKey: member.pixKey, amount, name: member.name, city: member.city }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao gerar PIX')
      setPixInfo(p => ({ ...p, [member.id]: { payload: data.payload, normalizedKey: data.normalizedKey } }))
      await navigator.clipboard.writeText(data.payload)
      setCopied(member.id)
      notify(`PIX de ${member.name} copiado!`)
      setTimeout(() => setCopied(null), 2500)
    } catch (e) {
      notify(`Erro ao gerar PIX: ${e.message}`, 'error')
    }
  }

  if (!show) return null

  return (
    <Sheet open={open} onClose={onClose} title="Pagamento do show">
      <Card sx={{ p: 2, mb: 2, bgcolor: t => alpha(t.palette.success.main, 0.06), borderColor: t => alpha(t.palette.success.main, 0.3) }}>
        <Typography fontWeight={800}>{show.venue}</Typography>
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'text.secondary', mb: 1 }}>
          <LocationOnRounded sx={{ fontSize: 15 }} /><Typography variant="caption">{show.city}</Typography>
        </Stack>
        <Typography variant="caption" color="text.secondary">Valor total</Typography>
        <Typography variant="h5" color="success.main">{fmtBRL2(total)}</Typography>
      </Card>

      {loading && <ListSkeleton rows={3} height={96} />}

      {!loading && members.length === 0 && (
        <Alert severity="info">Cadastre integrantes em Dashboard → Integrantes.</Alert>
      )}

      {!loading && members.length > 0 && (
        <>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
            <Typography variant="overline" color="text.secondary">
              Dividir entre {selected.length} integrante{selected.length !== 1 ? 's' : ''}
            </Typography>
            <Button size="small" startIcon={<SyncRounded />} onClick={redistributeEqual} color={locked.size > 0 ? 'primary' : 'inherit'}>
              Redistribuir{locked.size > 0 ? ` (${locked.size})` : ''}
            </Button>
          </Stack>

          <Stack spacing={1}>
            {members.map(m => {
              const sel = selected.includes(m.id)
              const isLock = locked.has(m.id)
              const amount = parseFloat(splits[m.id]) || 0
              const isCop = copied === m.id
              return (
                <Card key={m.id} sx={{ p: 1.5, opacity: sel ? 1 : 0.55, transition: 'opacity .2s' }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Checkbox checked={sel} onChange={() => toggleMember(m.id)} sx={{ p: 0.5 }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography fontWeight={700} noWrap>{m.name}</Typography>
                      {m.pixKey && <Typography variant="caption" color="text.secondary" noWrap component="div">{m.pixKey}</Typography>}
                    </Box>
                    {sel && (
                      <Stack direction="row" alignItems="center" spacing={0.25}>
                        <Typography fontWeight={800} color={isLock ? 'primary.light' : 'success.main'}>{fmtBRL2(amount)}</Typography>
                        <Tooltip title={isLock ? 'Valor fixado — clique para liberar' : 'Valor dividido automaticamente'}>
                          <span>
                            <IconButton size="small" disabled={!isLock} onClick={() => unlock(m.id)}>
                              {isLock ? <LockRounded fontSize="small" color="primary" /> : <LockOpenRounded fontSize="small" />}
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Stack>
                    )}
                  </Stack>

                  {sel && (
                    <>
                      <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
                        <TextField
                          size="small" type="number" value={splits[m.id] ?? ''} onChange={e => setAmount(m.id, e.target.value)}
                          slotProps={{ input: { startAdornment: <InputAdornment position="start">R$</InputAdornment> }, htmlInput: { min: 0, step: '0.01' } }}
                        />
                        <Button
                          variant="contained" color={isCop ? 'success' : 'primary'} onClick={() => copyPix(m)}
                          disabled={!m.pixKey || amount <= 0} sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                          startIcon={isCop ? <CheckRounded /> : <ContentCopyRounded />}
                        >
                          {isCop ? 'Copiado!' : 'Copiar PIX'}
                        </Button>
                      </Stack>
                      {pixInfo[m.id] && (
                        <Paper variant="outlined" sx={{ mt: 1, p: 1, bgcolor: 'background.default' }}>
                          <Typography variant="caption" color="text.secondary" component="div">
                            Chave: <Box component="strong" sx={{ color: 'primary.light' }}>{pixInfo[m.id].normalizedKey}</Box>
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace', wordBreak: 'break-all', fontSize: 10 }} component="div">
                            {pixInfo[m.id].payload}
                          </Typography>
                        </Paper>
                      )}
                    </>
                  )}
                </Card>
              )
            })}
          </Stack>

          <Alert
            sx={{ mt: 2 }}
            severity={balanced ? 'success' : 'warning'}
            icon={balanced ? <CheckCircleRounded /> : <WarningAmberRounded />}
            action={<Typography variant="caption" sx={{ pt: 0.75, pr: 1 }}>{fmtBRL2(splitSum)} / {fmtBRL2(total)}</Typography>}
          >
            {balanced ? 'Divisão ok' : remainder > 0 ? `Faltam ${fmtBRL2(remainder)}` : `Excede ${fmtBRL2(-remainder)}`}
          </Alert>
        </>
      )}
    </Sheet>
  )
}

// ─── dashboard tab ────────────────────────────────────────────────────────────

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

function useAnimatedValue(target, duration = 600) {
  const [val, setVal] = useState(target)
  const fromRef = useRef(target)
  const rafRef = useRef(null)
  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    const from = fromRef.current
    const t0 = performance.now()
    function tick(now) {
      const t = Math.min((now - t0) / duration, 1)
      const e = 1 - Math.pow(1 - t, 3)
      setVal(Math.round(from + (target - from) * e))
      if (t < 1) { rafRef.current = requestAnimationFrame(tick) }
      else { fromRef.current = target; rafRef.current = null }
    }
    rafRef.current = requestAnimationFrame(tick)
    const raf = rafRef.current
    return () => { if (raf) cancelAnimationFrame(raf) }
  }, [target, duration])
  return val
}

function MetricCard({ label, numericValue, format, icon, color = 'primary', delay = 0 }) {
  const animated = useAnimatedValue(numericValue)
  return (
    <Grow in timeout={400 + delay}>
      <Card sx={{ p: 2, minWidth: 0 }}>
        <Avatar sx={{ width: 40, height: 40, mb: 1.25, bgcolor: t => alpha(t.palette[color].main, 0.14), color: `${color}.main` }}>
          {icon}
        </Avatar>
        <Typography variant="h5" noWrap>{format ? format(animated) : animated}</Typography>
        <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.6 }}>{label}</Typography>
      </Card>
    </Grow>
  )
}

function BarRow({ label, value, max, color = 'primary', right, active, onClick, icon }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  const content = (
    <Stack direction="row" alignItems="center" spacing={1.25} sx={{ width: 1 }}>
      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ width: 96, flexShrink: 0, color: active ? 'primary.light' : 'text.secondary' }}>
        {icon}
        <Typography variant="caption" fontWeight={active ? 800 : 500} noWrap>{label}</Typography>
      </Stack>
      <LinearProgress variant="determinate" value={pct} color={color}
        sx={{ flex: 1, height: 8, borderRadius: 4, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { borderRadius: 4 } }} />
      <Typography variant="body2" fontWeight={700} sx={{ width: 24, textAlign: 'right' }}>{value}</Typography>
      {right !== undefined && (
        <Typography variant="caption" color={active ? 'primary.light' : 'text.secondary'} sx={{ width: 72, textAlign: 'right' }} noWrap>{right}</Typography>
      )}
    </Stack>
  )
  if (!onClick) return <Box sx={{ py: 0.6 }}>{content}</Box>
  return (
    <ButtonBase onClick={onClick} sx={{
      width: 1, borderRadius: 2, px: 1, py: 0.6, my: 0.25,
      bgcolor: t => active ? alpha(t.palette.primary.main, 0.1) : 'transparent',
      '&:hover': { bgcolor: 'action.hover' },
    }}>
      {content}
    </ButtonBase>
  )
}

function Panel({ title, icon, children, delay = 0 }) {
  return (
    <Grow in timeout={450 + delay}>
      <Card sx={{ p: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.25, color: 'text.secondary' }}>
          {icon}
          <Typography variant="overline">{title}</Typography>
        </Stack>
        {children}
      </Card>
    </Grow>
  )
}

function DashboardTab() {
  const [shows, setShows] = useState([])
  const [loading, setLoading] = useState(false)
  const [year, setYear] = useState(new Date().getFullYear())
  const _curMonth = new Date().getMonth()
  const [range, setRange] = useState([_curMonth, _curMonth])
  const [membersOpen, setMembersOpen] = useState(false)

  useEffect(() => {
    setLoading(true)
    fetch('/api/shows')
      .then(r => r.json())
      .then(d => setShows(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // ── seleção de range ──
  function handleMonthClick(i) {
    if (!range) setRange([i, i])
    else {
      const [a, b] = range
      if (a === b && a === i) setRange(null)
      else if (a === b) setRange([Math.min(a, i), Math.max(a, i)])
      else setRange(null)
    }
  }

  function monthState(i) {
    if (!range) return 'none'
    const [a, b] = range
    if (i === a || i === b) return 'edge'
    if (i > a && i < b) return 'middle'
    return 'none'
  }

  // ── derivações ──
  const now = new Date()

  function inPeriod(s) {
    const d = new Date(s.date)
    if (d.getFullYear() !== year) return false
    if (range) {
      const m = d.getMonth()
      if (m < range[0] || m > range[1]) return false
    }
    return true
  }

  const realizados = shows.filter(s => !s.cancelado && new Date(s.date) < now && inPeriod(s))
  const cancelados = shows.filter(s => s.cancelado && inPeriod(s))
  const proximos = shows.filter(s => !s.cancelado && new Date(s.date) >= now && inPeriod(s))

  const faturamento = realizados.reduce((a, s) => a + (s.valor || 0), 0)
  const total = realizados.length + cancelados.length
  const taxaCanc = total > 0 ? Math.round((cancelados.length / total) * 100) : 0

  const showsPorMes = MESES.map((_, i) => {
    const mes = shows.filter(s => {
      const d = new Date(s.date)
      return d.getFullYear() === year && d.getMonth() === i && !s.cancelado
    })
    return { idx: i, label: MESES[i], count: mes.length, valor: mes.reduce((a, s) => a + (s.valor || 0), 0) }
  })
  const maxShows = Math.max(...showsPorMes.map(m => m.count), 1)

  const cidadeMap = {}
  realizados.forEach(s => { if (s.city) cidadeMap[s.city] = (cidadeMap[s.city] || 0) + 1 })
  const cidades = Object.entries(cidadeMap).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const maxCidade = Math.max(...cidades.map(([, n]) => n), 1)

  const eletricos = realizados.filter(s => s.tipo === 'eletrico').length
  const acusticos = realizados.filter(s => s.tipo === 'acustico').length

  const periodoLabel = !range
    ? String(year)
    : range[0] === range[1]
      ? `${MESES[range[0]]}/${year}`
      : `${MESES[range[0]]}–${MESES[range[1]]}/${year}`

  const rangeHint = !range
    ? 'Toque para selecionar um mês ou intervalo'
    : range[0] === range[1]
      ? 'Toque em outro mês para formar intervalo'
      : 'Toque novamente para limpar'

  return (
    <Box sx={{ pb: 4 }}>
      <Card sx={{ mb: 2 }}>
        <CardActionArea onClick={() => setMembersOpen(true)} sx={{ p: 2 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{ bgcolor: t => alpha(t.palette.primary.main, 0.14), color: 'primary.light' }}><GroupsRounded /></Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography fontWeight={700}>Integrantes</Typography>
              <Typography variant="caption" color="text.secondary">Nomes e chaves PIX para dividir os cachês</Typography>
            </Box>
            <ChevronRightRounded color="disabled" />
          </Stack>
        </CardActionArea>
      </Card>

      <MembersSheet open={membersOpen} onClose={() => setMembersOpen(false)} />

      {loading && <ListSkeleton rows={4} height={120} />}

      {!loading && (
        <Stack spacing={2}>
          {/* seletor de período */}
          <Panel title="Período" icon={<CalendarMonthRounded fontSize="small" />}>
            <Stack direction="row" alignItems="center" justifyContent="center" spacing={1} sx={{ mb: 1.5 }}>
              <IconButton onClick={() => { setYear(y => y - 1); setRange(null) }} aria-label="Ano anterior"><ChevronLeftRounded /></IconButton>
              <Typography variant="h6" sx={{ minWidth: 64, textAlign: 'center' }}>{year}</Typography>
              <IconButton onClick={() => { setYear(y => y + 1); setRange(null) }} aria-label="Próximo ano"><ChevronRightRounded /></IconButton>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(4, 1fr)', sm: 'repeat(6, 1fr)' }, gap: 0.75 }}>
              <Chip
                label="Ano inteiro" clickable onClick={() => setRange(null)}
                color={!range ? 'primary' : 'default'} variant={!range ? 'filled' : 'outlined'}
                sx={{ gridColumn: '1 / -1' }}
              />
              {MESES.map((m, i) => {
                const st = monthState(i)
                return (
                  <Chip
                    key={m} label={m} clickable onClick={() => handleMonthClick(i)}
                    color={st !== 'none' ? 'primary' : 'default'}
                    variant={st === 'edge' ? 'filled' : 'outlined'}
                    sx={st === 'middle' ? { bgcolor: t => alpha(t.palette.primary.main, 0.12) } : undefined}
                  />
                )
              })}
            </Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1.25 }}>
              <Typography variant="caption" color="text.secondary" fontStyle="italic">{rangeHint}</Typography>
              {range && <Chip size="small" icon={<EventRounded />} label={periodoLabel} color="primary" variant="outlined" />}
            </Stack>
          </Panel>

          {/* métricas */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 1.5 }}>
            <MetricCard label="Faturamento" numericValue={faturamento} format={fmtBRL0} icon={<PaymentsRounded />} color="primary" />
            <MetricCard label="Próximos" numericValue={proximos.length} icon={<EventRounded />} color="primary" delay={80} />
            <MetricCard label="Realizados" numericValue={realizados.length} icon={<CheckCircleRounded />} color="success" delay={160} />
            <MetricCard label="Cancelados" numericValue={cancelados.length} icon={<BlockRounded />} color="error" delay={240} />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, alignItems: 'start' }}>
            <Panel title={`Shows por mês — ${year}`} icon={<TrendingUpRounded fontSize="small" />} delay={100}>
              {showsPorMes.map(({ idx, label, count, valor }) => (
                <BarRow key={idx} label={label} value={count} max={maxShows}
                  active={monthState(idx) !== 'none'} onClick={() => handleMonthClick(idx)}
                  right={valor > 0 ? fmtBRL0(valor) : ''} />
              ))}
            </Panel>

            <Stack spacing={2}>
              {cidades.length > 0 && (
                <Panel title={`Por cidade — ${periodoLabel}`} icon={<LocationOnRounded fontSize="small" />} delay={150}>
                  {cidades.map(([cidade, count]) => (
                    <BarRow key={cidade} label={cidade} value={count} max={maxCidade} color="secondary" />
                  ))}
                </Panel>
              )}

              <Panel title={`Realizados vs cancelados — ${periodoLabel}`} icon={<InsightsRounded fontSize="small" />} delay={200}>
                <BarRow label="Realizados" icon={<CheckCircleRounded sx={{ fontSize: 15 }} />} value={realizados.length} max={Math.max(realizados.length, cancelados.length, 1)} color="success" />
                <BarRow label="Cancelados" icon={<BlockRounded sx={{ fontSize: 15 }} />} value={cancelados.length} max={Math.max(realizados.length, cancelados.length, 1)} color="error" />
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'right', mt: 0.5 }}>
                  Taxa de cancelamento: <Box component="strong" sx={{ color: taxaCanc > 20 ? 'error.main' : 'text.primary' }}>{taxaCanc}%</Box>
                </Typography>
              </Panel>

              {(eletricos > 0 || acusticos > 0) && (
                <Panel title={`Tipo — ${periodoLabel}`} icon={<LibraryMusicRounded fontSize="small" />} delay={250}>
                  <BarRow label="Elétrico" icon={<BoltRounded sx={{ fontSize: 15 }} />} value={eletricos} max={Math.max(eletricos, acusticos, 1)} />
                  <BarRow label="Acústico" icon={<MusicNoteRounded sx={{ fontSize: 15 }} />} value={acusticos} max={Math.max(eletricos, acusticos, 1)} color="secondary" />
                </Panel>
              )}
            </Stack>
          </Box>
        </Stack>
      )}
    </Box>
  )
}

// ─── root ─────────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'shows', icon: <LibraryMusicRounded />, label: 'Shows', subtitle: 'Agenda de apresentações' },
  { id: 'bares', icon: <StorefrontRounded />, label: 'Bares', subtitle: 'Fotos dos locais' },
  { id: 'dashboard', icon: <InsightsRounded />, label: 'Dashboard', subtitle: 'Números da banda' },
]

function AdminShell({ onLogout }) {
  const theme = useTheme()
  const desktop = useMediaQuery(theme.breakpoints.up('md'))
  const [tab, setTab] = useState('shows')
  const current = TABS.find(t => t.id === tab)

  const nav = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: 1 }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ px: 2.5, height: 72 }}>
        <Avatar src="/logo.png" variant="rounded" sx={{ width: 40, height: 40, borderRadius: '10px' }} />
        <Box>
          <Typography fontWeight={800} lineHeight={1.1}>Retrôvers</Typography>
          <Typography variant="caption" color="text.secondary">Painel administrativo</Typography>
        </Box>
      </Stack>
      <Divider />
      <List sx={{ px: 1.5, py: 2, flex: 1 }}>
        {TABS.map(t => (
          <ListItemButton
            key={t.id}
            selected={tab === t.id}
            onClick={() => setTab(t.id)}
            sx={{
              borderRadius: 2.5, mb: 0.5,
              '&.Mui-selected': { bgcolor: a => alpha(a.palette.primary.main, 0.14), color: 'primary.light' },
              '&.Mui-selected .MuiListItemIcon-root': { color: 'primary.light' },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{t.icon}</ListItemIcon>
            <ListItemText primary={t.label} slotProps={{ primary: { fontWeight: 700 } }} />
          </ListItemButton>
        ))}
      </List>
      <Box sx={{ p: 1.5 }}>
        <Button fullWidth color="inherit" startIcon={<LogoutRounded />} onClick={onLogout} sx={{ justifyContent: 'flex-start', color: 'text.secondary' }}>
          Sair
        </Button>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100dvh', bgcolor: 'background.default' }}>
      {desktop && (
        <Drawer variant="permanent" sx={{ width: DRAWER_W, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_W, boxSizing: 'border-box' } }}>
          {nav}
        </Drawer>
      )}

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <AppBar
          position="sticky" elevation={0} color="transparent"
          sx={{ backdropFilter: 'blur(14px)', bgcolor: t => alpha(t.palette.background.default, 0.8), borderBottom: 1, borderColor: 'divider' }}
        >
          <Toolbar sx={{ gap: 1.5 }}>
            {!desktop && <Avatar src="/logo.png" variant="rounded" sx={{ width: 34, height: 34, borderRadius: '9px' }} />}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h6" lineHeight={1.15} noWrap>{current.label}</Typography>
              <Typography variant="caption" color="text.secondary" noWrap component="div">{current.subtitle}</Typography>
            </Box>
            {!desktop && (
              <Tooltip title="Sair">
                <IconButton onClick={onLogout} aria-label="Sair"><LogoutRounded /></IconButton>
              </Tooltip>
            )}
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ p: { xs: 2, md: 4 }, pb: { xs: 12, md: 4 }, maxWidth: 1100, mx: 'auto' }}>
          <Fade in key={tab} timeout={350}>
            <Box>
              {tab === 'shows' && <ShowsTab />}
              {tab === 'bares' && <BaresTab />}
              {tab === 'dashboard' && <DashboardTab />}
            </Box>
          </Fade>
        </Box>
      </Box>

      {!desktop && (
        <Paper elevation={0} sx={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 30, borderTop: 1, borderColor: 'divider', pb: 'env(safe-area-inset-bottom)' }}>
          <BottomNavigation showLabels value={tab} onChange={(_, v) => setTab(v)} sx={{ bgcolor: 'background.paper', height: 64 }}>
            {TABS.map(t => <BottomNavigationAction key={t.id} value={t.id} label={t.label} icon={t.icon} />)}
          </BottomNavigation>
        </Paper>
      )}
    </Box>
  )
}

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(null) // null = verificando

  useEffect(() => {
    fetch('/api/auth')
      .then(r => setLoggedIn(r.ok))
      .catch(() => setLoggedIn(false))
  }, [])

  async function logout() {
    await fetch('/api/auth', { method: 'DELETE' })
    setLoggedIn(false)
  }

  if (loggedIn === null) {
    return (
      <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', bgcolor: 'background.default' }}>
        <Stack alignItems="center" spacing={2}>
          <CircularProgress />
          <Typography variant="body2" color="text.secondary">Verificando sessão...</Typography>
        </Stack>
      </Box>
    )
  }

  return (
    <FeedbackProvider>
      {loggedIn ? <AdminShell onLogout={logout} /> : <LoginScreen onLogin={() => setLoggedIn(true)} />}
    </FeedbackProvider>
  )
}
