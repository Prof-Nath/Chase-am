@echo off
cd /d "%~dp0"
py -3 serve-phone-test.py --lan
pause
