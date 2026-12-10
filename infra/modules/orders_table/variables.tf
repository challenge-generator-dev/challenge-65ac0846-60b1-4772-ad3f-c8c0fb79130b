variable "table_name" {
  description = "Nombre definitivo de la tabla DynamoDB de órdenes que crea el módulo; debe ser único dentro de la cuenta y la región."
  type        = string

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres alfanuméricos, guiones, puntos o guiones bajos."
  }
}

variable "environment" {
  description = "Entorno lógico al que pertenece la tabla; se refleja en las etiquetas para facilitar el inventario y el control de costos."
  type        = string

  validation {
    condition     = length(trimspace(var.environment)) > 0
    error_message = "El entorno no puede estar vacío."
  }
}

variable "tags" {
  description = "Mapa de etiquetas adicionales que se combinan con las etiquetas base del módulo; no incluir credenciales ni datos sensibles."
  type        = map(string)
  default     = {}
}

variable "enable_point_in_time_recovery" {
  description = "Habilita la recuperación a un punto en el tiempo para proteger las órdenes ante borrados o escrituras accidentales."
  type        = bool
  default     = false
}

variable "deletion_protection_enabled" {
  description = "Impide que la tabla se elimine por accidente mientras la protección esté activa; conviene habilitarlo en entornos productivos."
  type        = bool
  default     = false
}