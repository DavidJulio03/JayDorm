# Feature: Perfil Propio y Preferencias (`profile`)

- **Estado:** `[Planificado — Fase 7]`
- **Ruta:** `/profile`
- **Módulo fuente previsto:** `src/features/profile/` + `src/domain/student/` + `src/domain/compatibility/`

---

## 1. Objetivo desde el POV del Usuario Final

Permitir al estudiante revisar cómo ven los demás su tarjeta verificada `@etown.edu`, ajustar sus hábitos de convivencia o residencia preferida (actualizando de inmediato el orden de compatibilidad en Discover), pausar temporalmente su visibilidad si ya encontró roommate y cerrar sesión.

---

## 2. Componentes y Capacidades Previstas

- `ProfileHeader`: foto/avatar, nombre, año académico, carrera y badge verificada `Verified @etown.edu`.
- `ProfileCardPreview`: vista previa fiel de cómo aparece su tarjeta en Discover para otros estudiantes.
- `HabitsEditorForm`: permite actualizar bio, horario de sueño, limpieza, ruido, política de invitados, residencias preferidas de Elizabethtown College y prioridades (`weights`).
- `VisibilityToggle`: interruptor accesible **"Pause my profile (I found a roommate)"** que oculta el perfil en Discover sin borrar matches ni chats existentes.
- `LogoutButton`: cierra sesión de forma segura y redirige a `/login`.

---

## 3. Reglas de Negocio y UX

- Al guardar cambios en hábitos o prioridades, se notifica éxito de forma accesible (`role="status"`), se persiste el perfil actualizado y el próximo ingreso a `/discover` refleja el nuevo ranking de compatibilidad.
- No permite editar el correo institucional `@etown.edu` directamente desde aquí (garantiza integridad de verificación).
- Validación consistente con Zod antes de guardar (bio, mínimo 1 preferencia de residencia).

---

## 4. Casos de Test TDD Obligatorios (Escribir ANTES en Fase 7)

1. Muestra el correo `@etown.edu` como verificado (solo lectura) y renderiza la vista previa de tarjeta con los hábitos actuales.
2. Editar horario de sueño, limpieza o residencia preferida y guardar muestra confirmación accesible y refleja el nuevo orden/porcentaje al regresar a `/discover`.
3. Activar y desactivar **"Pause my profile"** actualiza el estado de visibilidad manteniendo accesibles los matches existentes.
4. Hacer clic en **Log out** limpia la sesión activa y redirige a `/login`.
5. Pasa auditoría `axe-core` (`expectNoA11yViolations`) sin violaciones de accesibilidad.
