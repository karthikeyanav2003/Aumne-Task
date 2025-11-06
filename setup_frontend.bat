@echo off
cd frontend
if not exist node_modules npm install
echo Frontend setup complete!
pause