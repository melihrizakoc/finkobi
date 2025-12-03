#!/bin/bash

# Finkobi Uygulamasını Başlatma Script'i
# Backend ve Frontend'i aynı anda başlatır

echo "🚀 Finkobi uygulaması başlatılıyor..."

# Terminalde renk kodları
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Backend'i başlat
echo -e "${BLUE}Backend başlatılıyor (Port 5000)...${NC}"
cd backend
python3 app.py &
BACKEND_PID=$!

# Backend'in başlaması için kısa bir bekleme
sleep 3

# Frontend'i başlat
echo -e "${BLUE}Frontend başlatılıyor (Port 3000)...${NC}"
cd ../frontend
npm start &
FRONTEND_PID=$!

# Bilgilendirme
echo -e "${GREEN}✓ Backend PID: $BACKEND_PID${NC}"
echo -e "${GREEN}✓ Frontend PID: $FRONTEND_PID${NC}"
echo ""
echo -e "${GREEN}Uygulama başarıyla başlatıldı!${NC}"
echo "Backend: http://127.0.0.1:5000"
echo "Frontend: http://localhost:3000"
echo ""
echo "Uygulamayı durdurmak için Ctrl+C tuşuna basın"

# Ctrl+C ile her iki servisi de durdur
trap "echo ''; echo 'Uygulama durduruluyor...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT

# Script'in çalışmaya devam etmesini sağla
wait
