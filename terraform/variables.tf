variable "project"       { type = string  default = "sufyan-store" }
variable "region"        { type = string  default = "us-east-1" }
variable "instance_type" { type = string  default = "t3.medium" }
variable "ami_id"        { type = string  description = "Ubuntu 22.04 AMI id for your region" }
variable "key_name"      { type = string  description = "Existing EC2 key pair name" }
variable "ssh_cidr"      { type = string  default = "0.0.0.0/0" description = "Restrict this in production!" }
