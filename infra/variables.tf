variable "region" {
  description = "Región de AWS donde se despliega la tabla de órdenes y el resto de la infraestructura del reto."
  type        = string
  default     = "us-east-1"

  validation {
    condition     = can(regex("^[a-z]{2}(-gov)?-[a-z]+-[0-9]$", var.region))
    error_message = "La región debe tener un formato válido de AWS, por ejemplo us-east-1 o eu-west-2."
  }
}

variable "environment" {
  description = "Nombre del entorno de despliegue; se usa en las etiquetas y en el nombre de la tabla."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "qa", "staging", "prod"], var.environment)
    error_message = "El entorno debe ser uno de: dev, qa, staging o prod."
  }
}

variable "project_name" {
  description = "Nombre corto del proyecto, aplicado como etiqueta común a todos los recursos creados."
  type        = string
  default     = "orders-crud"

  validation {
    condition     = length(trimspace(var.project_name)) > 0
    error_message = "El nombre del proyecto no puede estar vacío."
  }
}

variable "table_name" {
  description = "Nombre base de la tabla DynamoDB de órdenes; la configuración raíz compone el nombre final por entorno."
  type        = string
  default     = "orders"

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,255}$", var.table_name))
    error_message = "El nombre de la tabla debe tener entre 3 y 255 caracteres alfanuméricos, guiones, puntos o guiones bajos."
  }
}

variable "tags" {
  description = "Etiquetas adicionales aportadas por el equipo para el entorno; no deben contener secretos ni datos personales."
  type        = map(string)
  default     = {}
}