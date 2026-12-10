output "table_name" {
  description = "Nombre de la tabla DynamoDB de órdenes creada por el módulo; se usa en la configuración de la API CRUD."
  value       = aws_dynamodb_table.orders.name
}

output "table_id" {
  description = "Identificador interno que AWS asigna a la tabla; en DynamoDB coincide normalmente con el nombre."
  value       = aws_dynamodb_table.orders.id
}

output "table_arn" {
  description = "ARN completo de la tabla de órdenes, necesario para construir políticas IAM de mínimo privilegio."
  value       = aws_dynamodb_table.orders.arn
}

output "hash_key" {
  description = "Nombre de la clave de partición de la tabla; la API debe enviar siempre orderId en las operaciones de lectura y escritura."
  value       = aws_dynamodb_table.orders.hash_key
}

output "billing_mode" {
  description = "Modo de facturación efectivo de la tabla; se mantiene en PAY_PER_REQUEST para evitar capacidad aprovisionada."
  value       = aws_dynamodb_table.orders.billing_mode
}