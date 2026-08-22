output "app_public_ip" {
  description = "Public IP of the app instance"
  value       = aws_instance.app.public_ip
}
output "vpc_id" {
  value = aws_vpc.main.id
}
