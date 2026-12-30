@echo off
title Website opruimen
cd /d "%~dp0"
if not exist "public\images" goto fout
for %%I in ("%~dp0..") do set "DOEL=%%~fI\Oude websitebestanden"
if not exist "%DOEL%" mkdir "%DOEL%"
if not exist "%DOEL%" goto fout
echo Even geduld, de oude bestanden worden verplaatst...
if exist "public\images\404-computer-begin.png" move /Y "public\images\404-computer-begin.png" "%DOEL%\" >nul
if exist "public\images\404-telefoon-begin.png" move /Y "public\images\404-telefoon-begin.png" "%DOEL%\" >nul
if exist "public\images\bandit-bars-dtp-v2.png" move /Y "public\images\bandit-bars-dtp-v2.png" "%DOEL%\" >nul
if exist "public\images\bandit-bars-dtp.png" move /Y "public\images\bandit-bars-dtp.png" "%DOEL%\" >nul
if exist "public\images\bandit-bars-insta-post-nacht-v3.png" move /Y "public\images\bandit-bars-insta-post-nacht-v3.png" "%DOEL%\" >nul
if exist "public\images\bandit-bars-insta-post-nacht-v4.png" move /Y "public\images\bandit-bars-insta-post-nacht-v4.png" "%DOEL%\" >nul
if exist "public\images\bandit-bars-insta-post-nacht.png" move /Y "public\images\bandit-bars-insta-post-nacht.png" "%DOEL%\" >nul
if exist "public\images\bandit-bars-ontwerp-hot-pepper-v2.png" move /Y "public\images\bandit-bars-ontwerp-hot-pepper-v2.png" "%DOEL%\" >nul
if exist "public\images\bandit-bars-ontwerp-hot-pepper.png" move /Y "public\images\bandit-bars-ontwerp-hot-pepper.png" "%DOEL%\" >nul
if exist "public\images\bandit-bars-ontwerp-original-v2.png" move /Y "public\images\bandit-bars-ontwerp-original-v2.png" "%DOEL%\" >nul
if exist "public\images\bandit-bars-ontwerp-original.png" move /Y "public\images\bandit-bars-ontwerp-original.png" "%DOEL%\" >nul
if exist "public\images\crash-scherm-rustig.png" move /Y "public\images\crash-scherm-rustig.png" "%DOEL%\" >nul
if exist "public\images\herman-laatste-foto.jpg" move /Y "public\images\herman-laatste-foto.jpg" "%DOEL%\" >nul
if exist "public\images\herman-laatste-foto.png" move /Y "public\images\herman-laatste-foto.png" "%DOEL%\" >nul
if exist "public\images\herman-museum.png" move /Y "public\images\herman-museum.png" "%DOEL%\" >nul
if exist "public\images\herman-schets-1.jpg" move /Y "public\images\herman-schets-1.jpg" "%DOEL%\" >nul
if exist "public\images\herman-schets-2.jpg" move /Y "public\images\herman-schets-2.jpg" "%DOEL%\" >nul
if exist "public\images\herman-schets-3.jpg" move /Y "public\images\herman-schets-3.jpg" "%DOEL%\" >nul
if exist "public\images\herman-schets-4.jpg" move /Y "public\images\herman-schets-4.jpg" "%DOEL%\" >nul
if exist "public\images\herman-schets-5.jpg" move /Y "public\images\herman-schets-5.jpg" "%DOEL%\" >nul
if exist "public\images\herman-schets-6.jpg" move /Y "public\images\herman-schets-6.jpg" "%DOEL%\" >nul
if exist "public\images\herman-schets-8.jpg" move /Y "public\images\herman-schets-8.jpg" "%DOEL%\" >nul
if exist "public\images\herman-voorbeeld-studio.jpg" move /Y "public\images\herman-voorbeeld-studio.jpg" "%DOEL%\" >nul
if exist "public\images\iconen\illustrator.svg" move /Y "public\images\iconen\illustrator.svg" "%DOEL%\" >nul
if exist "public\images\iconen\photoshop.svg" move /Y "public\images\iconen\photoshop.svg" "%DOEL%\" >nul
if exist "public\images\iconen\premiere-pro.svg" move /Y "public\images\iconen\premiere-pro.svg" "%DOEL%\" >nul
if exist "public\images\oude-computer.png" move /Y "public\images\oude-computer.png" "%DOEL%\" >nul
if exist "public\images\profile-v2.png" move /Y "public\images\profile-v2.png" "%DOEL%\" >nul
if exist "public\images\profile.jpg" move /Y "public\images\profile.jpg" "%DOEL%\" >nul
if exist "public\images\project-bandit-bars-v2.png" move /Y "public\images\project-bandit-bars-v2.png" "%DOEL%\" >nul
if exist "public\images\project-bandit-bars-v3.png" move /Y "public\images\project-bandit-bars-v3.png" "%DOEL%\" >nul
if exist "public\images\project-bandit-bars.png" move /Y "public\images\project-bandit-bars.png" "%DOEL%\" >nul
if exist "public\images\project-coming-soon.jpg" move /Y "public\images\project-coming-soon.jpg" "%DOEL%\" >nul
if exist "public\images\project-coming-soon.png" move /Y "public\images\project-coming-soon.png" "%DOEL%\" >nul
if exist "public\images\project-giftig.jpg" move /Y "public\images\project-giftig.jpg" "%DOEL%\" >nul
if exist "public\images\project-giftig.png" move /Y "public\images\project-giftig.png" "%DOEL%\" >nul
if exist "public\images\project-smart.jpg" move /Y "public\images\project-smart.jpg" "%DOEL%\" >nul
if exist "public\images\smart-iphone-template.png" move /Y "public\images\smart-iphone-template.png" "%DOEL%\" >nul
if exist "public\images\smart-poster.jpg" move /Y "public\images\smart-poster.jpg" "%DOEL%\" >nul
if exist "public\images\vindkracht13-bank-na.png" move /Y "public\images\vindkracht13-bank-na.png" "%DOEL%\" >nul
if exist "public\images\vindkracht13-bank-voor.png" move /Y "public\images\vindkracht13-bank-voor.png" "%DOEL%\" >nul
if exist "public\images\vindkracht13-ontwerp.png" move /Y "public\images\vindkracht13-ontwerp.png" "%DOEL%\" >nul
if exist "public\images\vindkracht13-publiek.png" move /Y "public\images\vindkracht13-publiek.png" "%DOEL%\" >nul
if exist "public\images\vindkracht13-stand-beurs-v2.png" move /Y "public\images\vindkracht13-stand-beurs-v2.png" "%DOEL%\" >nul
if exist "public\images\vindkracht13-stand-beurs.png" move /Y "public\images\vindkracht13-stand-beurs.png" "%DOEL%\" >nul
if exist "public\images\vindkracht13-stand-opbouw-v2.png" move /Y "public\images\vindkracht13-stand-opbouw-v2.png" "%DOEL%\" >nul
if exist "public\images\vindkracht13-stand-opbouw.png" move /Y "public\images\vindkracht13-stand-opbouw.png" "%DOEL%\" >nul
if exist "public\images\webdesign-animatie-stilstaand.png" move /Y "public\images\webdesign-animatie-stilstaand.png" "%DOEL%\" >nul
if exist "public\images\wwv-doek-bank-v2.png" move /Y "public\images\wwv-doek-bank-v2.png" "%DOEL%\" >nul
if exist "public\images\wwv-doek-bank.png" move /Y "public\images\wwv-doek-bank.png" "%DOEL%\" >nul
if exist "public\images\wwv-doek-slogan-v2.png" move /Y "public\images\wwv-doek-slogan-v2.png" "%DOEL%\" >nul
if exist "public\images\wwv-doek-slogan-v3.png" move /Y "public\images\wwv-doek-slogan-v3.png" "%DOEL%\" >nul
if exist "public\images\wwv-doek-slogan.png" move /Y "public\images\wwv-doek-slogan.png" "%DOEL%\" >nul
if exist "public\images\wwv-doek-tekstballon.png" move /Y "public\images\wwv-doek-tekstballon.png" "%DOEL%\" >nul
if exist "public\images\wwv-stand-beurs.png" move /Y "public\images\wwv-stand-beurs.png" "%DOEL%\" >nul
if exist "public\images\wwv-stand-opbouw.png" move /Y "public\images\wwv-stand-opbouw.png" "%DOEL%\" >nul
if exist "public\videos\404-computer-intro-v2.mp4" move /Y "public\videos\404-computer-intro-v2.mp4" "%DOEL%\" >nul
if exist "public\videos\404-computer-intro-v3.mp4" move /Y "public\videos\404-computer-intro-v3.mp4" "%DOEL%\" >nul
if exist "public\videos\404-computer-intro.mp4" move /Y "public\videos\404-computer-intro.mp4" "%DOEL%\" >nul
if exist "public\videos\404-computer-loop-v2.mp4" move /Y "public\videos\404-computer-loop-v2.mp4" "%DOEL%\" >nul
if exist "public\videos\404-computer-loop-v3.mp4" move /Y "public\videos\404-computer-loop-v3.mp4" "%DOEL%\" >nul
if exist "public\videos\404-computer-loop.mp4" move /Y "public\videos\404-computer-loop.mp4" "%DOEL%\" >nul
if exist "public\videos\404-telefoon-intro.mp4" move /Y "public\videos\404-telefoon-intro.mp4" "%DOEL%\" >nul
if exist "public\videos\404-telefoon-loop.mp4" move /Y "public\videos\404-telefoon-loop.mp4" "%DOEL%\" >nul
if exist "public\videos\f1-animatie-mobiel-v2.mp4" move /Y "public\videos\f1-animatie-mobiel-v2.mp4" "%DOEL%\" >nul
if exist "public\videos\f1-animatie-mobiel.mp4" move /Y "public\videos\f1-animatie-mobiel.mp4" "%DOEL%\" >nul
if exist "public\videos\f1-animatie-v2.mp4" move /Y "public\videos\f1-animatie-v2.mp4" "%DOEL%\" >nul
if exist "public\videos\f1-animatie.mp4" move /Y "public\videos\f1-animatie.mp4" "%DOEL%\" >nul
if exist "public\videos\webdesign-animatie-mobiel.mp4" move /Y "public\videos\webdesign-animatie-mobiel.mp4" "%DOEL%\" >nul
if exist "public\videos\webdesign-animatie.mp4" move /Y "public\videos\webdesign-animatie.mp4" "%DOEL%\" >nul
set OVER=0
if exist "public\images\404-computer-begin.png" set /a OVER+=1 >nul
if exist "public\images\404-telefoon-begin.png" set /a OVER+=1 >nul
if exist "public\images\bandit-bars-dtp-v2.png" set /a OVER+=1 >nul
if exist "public\images\bandit-bars-dtp.png" set /a OVER+=1 >nul
if exist "public\images\bandit-bars-insta-post-nacht-v3.png" set /a OVER+=1 >nul
if exist "public\images\bandit-bars-insta-post-nacht-v4.png" set /a OVER+=1 >nul
if exist "public\images\bandit-bars-insta-post-nacht.png" set /a OVER+=1 >nul
if exist "public\images\bandit-bars-ontwerp-hot-pepper-v2.png" set /a OVER+=1 >nul
if exist "public\images\bandit-bars-ontwerp-hot-pepper.png" set /a OVER+=1 >nul
if exist "public\images\bandit-bars-ontwerp-original-v2.png" set /a OVER+=1 >nul
if exist "public\images\bandit-bars-ontwerp-original.png" set /a OVER+=1 >nul
if exist "public\images\crash-scherm-rustig.png" set /a OVER+=1 >nul
if exist "public\images\herman-laatste-foto.jpg" set /a OVER+=1 >nul
if exist "public\images\herman-laatste-foto.png" set /a OVER+=1 >nul
if exist "public\images\herman-museum.png" set /a OVER+=1 >nul
if exist "public\images\herman-schets-1.jpg" set /a OVER+=1 >nul
if exist "public\images\herman-schets-2.jpg" set /a OVER+=1 >nul
if exist "public\images\herman-schets-3.jpg" set /a OVER+=1 >nul
if exist "public\images\herman-schets-4.jpg" set /a OVER+=1 >nul
if exist "public\images\herman-schets-5.jpg" set /a OVER+=1 >nul
if exist "public\images\herman-schets-6.jpg" set /a OVER+=1 >nul
if exist "public\images\herman-schets-8.jpg" set /a OVER+=1 >nul
if exist "public\images\herman-voorbeeld-studio.jpg" set /a OVER+=1 >nul
if exist "public\images\iconen\illustrator.svg" set /a OVER+=1 >nul
if exist "public\images\iconen\photoshop.svg" set /a OVER+=1 >nul
if exist "public\images\iconen\premiere-pro.svg" set /a OVER+=1 >nul
if exist "public\images\oude-computer.png" set /a OVER+=1 >nul
if exist "public\images\profile-v2.png" set /a OVER+=1 >nul
if exist "public\images\profile.jpg" set /a OVER+=1 >nul
if exist "public\images\project-bandit-bars-v2.png" set /a OVER+=1 >nul
if exist "public\images\project-bandit-bars-v3.png" set /a OVER+=1 >nul
if exist "public\images\project-bandit-bars.png" set /a OVER+=1 >nul
if exist "public\images\project-coming-soon.jpg" set /a OVER+=1 >nul
if exist "public\images\project-coming-soon.png" set /a OVER+=1 >nul
if exist "public\images\project-giftig.jpg" set /a OVER+=1 >nul
if exist "public\images\project-giftig.png" set /a OVER+=1 >nul
if exist "public\images\project-smart.jpg" set /a OVER+=1 >nul
if exist "public\images\smart-iphone-template.png" set /a OVER+=1 >nul
if exist "public\images\smart-poster.jpg" set /a OVER+=1 >nul
if exist "public\images\vindkracht13-bank-na.png" set /a OVER+=1 >nul
if exist "public\images\vindkracht13-bank-voor.png" set /a OVER+=1 >nul
if exist "public\images\vindkracht13-ontwerp.png" set /a OVER+=1 >nul
if exist "public\images\vindkracht13-publiek.png" set /a OVER+=1 >nul
if exist "public\images\vindkracht13-stand-beurs-v2.png" set /a OVER+=1 >nul
if exist "public\images\vindkracht13-stand-beurs.png" set /a OVER+=1 >nul
if exist "public\images\vindkracht13-stand-opbouw-v2.png" set /a OVER+=1 >nul
if exist "public\images\vindkracht13-stand-opbouw.png" set /a OVER+=1 >nul
if exist "public\images\webdesign-animatie-stilstaand.png" set /a OVER+=1 >nul
if exist "public\images\wwv-doek-bank-v2.png" set /a OVER+=1 >nul
if exist "public\images\wwv-doek-bank.png" set /a OVER+=1 >nul
if exist "public\images\wwv-doek-slogan-v2.png" set /a OVER+=1 >nul
if exist "public\images\wwv-doek-slogan-v3.png" set /a OVER+=1 >nul
if exist "public\images\wwv-doek-slogan.png" set /a OVER+=1 >nul
if exist "public\images\wwv-doek-tekstballon.png" set /a OVER+=1 >nul
if exist "public\images\wwv-stand-beurs.png" set /a OVER+=1 >nul
if exist "public\images\wwv-stand-opbouw.png" set /a OVER+=1 >nul
if exist "public\videos\404-computer-intro-v2.mp4" set /a OVER+=1 >nul
if exist "public\videos\404-computer-intro-v3.mp4" set /a OVER+=1 >nul
if exist "public\videos\404-computer-intro.mp4" set /a OVER+=1 >nul
if exist "public\videos\404-computer-loop-v2.mp4" set /a OVER+=1 >nul
if exist "public\videos\404-computer-loop-v3.mp4" set /a OVER+=1 >nul
if exist "public\videos\404-computer-loop.mp4" set /a OVER+=1 >nul
if exist "public\videos\404-telefoon-intro.mp4" set /a OVER+=1 >nul
if exist "public\videos\404-telefoon-loop.mp4" set /a OVER+=1 >nul
if exist "public\videos\f1-animatie-mobiel-v2.mp4" set /a OVER+=1 >nul
if exist "public\videos\f1-animatie-mobiel.mp4" set /a OVER+=1 >nul
if exist "public\videos\f1-animatie-v2.mp4" set /a OVER+=1 >nul
if exist "public\videos\f1-animatie.mp4" set /a OVER+=1 >nul
if exist "public\videos\webdesign-animatie-mobiel.mp4" set /a OVER+=1 >nul
if exist "public\videos\webdesign-animatie.mp4" set /a OVER+=1 >nul
echo.
if not "%OVER%"=="0" goto deels
echo KLAAR! Alle oude bestanden staan nu in de map "Oude websitebestanden".
echo Er is niks weggegooid.
start "" explorer "%DOEL%"
echo.
pause
(goto) 2>nul & del "%~f0"
:deels
echo Let op: %OVER% bestanden konden niet worden verplaatst.
echo Maak een foto van dit scherm en stuur die in de chat.
pause
exit /b
:fout
echo Dit bestand staat niet in de map van je website. Er is niks veranderd.
pause
exit /b
