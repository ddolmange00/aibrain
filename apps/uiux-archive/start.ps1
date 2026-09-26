param(
  [string]$ListenHost = "127.0.0.1",
  [int]$Port = 4174
)

$appRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $appRoot
node server.mjs --host $ListenHost --port $Port
