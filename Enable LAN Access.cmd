@echo off
echo GISPrep Lab - allow TCP 4173 from devices on your local subnet only.
echo Right-click this file and choose Run as administrator.
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $taskRuleName='GISPrep Lab - local network 4173'; if(-not (Get-NetFirewallRule -DisplayName $taskRuleName -ErrorAction SilentlyContinue)){New-NetFirewallRule -DisplayName $taskRuleName -Direction Inbound -Action Allow -Protocol TCP -LocalPort 4173 -RemoteAddress LocalSubnet -Profile Any -Program (Get-Command node).Source | Out-Null}; Write-Host 'Local-network access rule is ready.'"
if errorlevel 1 echo Could not create the rule. Run this file as administrator.
pause
