// Decisión de negocio: el catálogo de clínicas aliadas NO se publica (nombres, imágenes ni documentos), para que el paciente no las contacte por fuera del proceso de Planmed.
// Esta ruta se conserva por compatibilidad con SiteClinicsList y responde siempre la lista vacía. El catálogo completo sigue disponible solo para el administrador
// (GET /api/admin/clinics, con sesión) y sus datos en disco no se tocan. /api/public/clinics/media/* se conserva: lo usan las vistas previas del panel.
export default defineEventHandler((event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  return clinicsDefault()
})
