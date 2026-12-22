@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo   Paper ^& Glass — 设计预览
echo   正在启动本地预览：http://127.0.0.1:4173/
echo   关闭此窗口即可停止服务。
echo.
start "" "http://127.0.0.1:4173/"
node tools\serve-preview.mjs 4173 design-preview
