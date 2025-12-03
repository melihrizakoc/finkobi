import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Chip,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  People as PeopleIcon,
  Inventory as InventoryIcon,
  Receipt as ReceiptIcon,
  AccountBalance as BankIcon,
} from '@mui/icons-material';
import { raporAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatNumber } from '../../utils/helpers';

const GenelRapor = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [rapor, setRapor] = useState(null);

  useEffect(() => {
    loadRapor();
  }, []);

  const loadRapor = async () => {
    setLoading(true);
    try {
      const response = await raporAPI.getGenel(user.sirket_id);
      setRapor(response.data);
    } catch (error) {
      console.error('Genel rapor yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!rapor) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>Genel Rapor</Typography>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">Rapor yüklenemedi</Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Genel İşletme Raporu
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        {user.sirket_adi} - Güncel Durum Özeti
      </Typography>

      {/* Finansal Özet */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <BankIcon color="primary" />
                <Typography color="text.secondary" variant="body2">
                  Toplam Nakit
                </Typography>
              </Box>
              <Typography variant="h5" fontWeight="bold">
                {formatCurrency(rapor.toplam_nakit || 0)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {rapor.banka_kasa_sayisi || 0} hesap
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <TrendingUp color="success" />
                <Typography color="text.secondary" variant="body2">
                  Toplam Alacak
                </Typography>
              </Box>
              <Typography variant="h5" fontWeight="bold" color="success.main">
                {formatCurrency(rapor.toplam_alacak || 0)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {rapor.bekleyen_tahsilat || 0} fatura
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <TrendingDown color="error" />
                <Typography color="text.secondary" variant="body2">
                  Toplam Borç
                </Typography>
              </Box>
              <Typography variant="h5" fontWeight="bold" color="error.main">
                {formatCurrency(rapor.toplam_borc || 0)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {rapor.bekleyen_odeme || 0} fatura
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card sx={{ bgcolor: (rapor.net_bakiye || 0) >= 0 ? 'success.light' : 'error.light' }}>
            <CardContent>
              <Typography color="text.secondary" variant="body2" gutterBottom>
                Net Bakiye
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {formatCurrency(rapor.net_bakiye || 0)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Nakit + Alacak - Borç
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* İstatistikler */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <PeopleIcon color="info" />
                <Typography color="text.secondary" variant="body2">
                  Cari Hesaplar
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight="bold">
                {rapor.toplam_cari || 0}
              </Typography>
              <Box display="flex" gap={1} mt={1}>
                <Chip label={`${rapor.musteri_sayisi || 0} Müşteri`} size="small" color="success" variant="outlined" />
                <Chip label={`${rapor.tedarikci_sayisi || 0} Tedarikçi`} size="small" color="primary" variant="outlined" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <InventoryIcon color="warning" />
                <Typography color="text.secondary" variant="body2">
                  Ürün Stoğu
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight="bold">
                {rapor.toplam_urun || 0}
              </Typography>
              <Typography variant="body2" color="error.main" mt={1}>
                {rapor.kritik_stok || 0} ürün kritik seviyede
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <ReceiptIcon color="success" />
                <Typography color="text.secondary" variant="body2">
                  Bu Ay Satış
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight="bold" color="success.main">
                {rapor.aylik_satis_adet || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary" mt={1}>
                {formatCurrency(rapor.aylik_satis_tutar || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <ReceiptIcon color="error" />
                <Typography color="text.secondary" variant="body2">
                  Bu Ay Alış/Gider
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight="bold" color="error.main">
                {rapor.aylik_gider_adet || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary" mt={1}>
                {formatCurrency(rapor.aylik_gider_tutar || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* En Çok İşlem Yapılan Cariler */}
      <Paper sx={{ mb: 3 }}>
        <Box p={2}>
          <Typography variant="h6" gutterBottom>
            En Çok İşlem Yapılan Cariler (Son 30 Gün)
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Cari Adı</TableCell>
                <TableCell>Tip</TableCell>
                <TableCell align="right">İşlem Sayısı</TableCell>
                <TableCell align="right">Toplam Tutar</TableCell>
                <TableCell align="right">Bakiye</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(rapor.top_cariler || []).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    Henüz veri yok
                  </TableCell>
                </TableRow>
              ) : (
                (rapor.top_cariler || []).map((cari, index) => (
                  <TableRow key={index}>
                    <TableCell>{cari.unvan}</TableCell>
                    <TableCell>
                      <Chip label={cari.tip} size="small" color={cari.tip === 'Müşteri' ? 'success' : 'primary'} />
                    </TableCell>
                    <TableCell align="right">{cari.islem_sayisi}</TableCell>
                    <TableCell align="right">{formatCurrency(cari.toplam_tutar || 0)}</TableCell>
                    <TableCell align="right">
                      <Typography color={cari.bakiye >= 0 ? 'success.main' : 'error.main'}>
                        {formatCurrency(cari.bakiye || 0)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Kritik Stok Ürünleri */}
      <Paper>
        <Box p={2}>
          <Typography variant="h6" gutterBottom>
            Kritik Stok Seviyesindeki Ürünler
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Ürün Adı</TableCell>
                <TableCell>Kod</TableCell>
                <TableCell align="right">Mevcut Stok</TableCell>
                <TableCell align="right">Min. Seviye</TableCell>
                <TableCell>Durum</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(rapor.kritik_stok_urunler || []).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    Kritik stokta ürün yok
                  </TableCell>
                </TableRow>
              ) : (
                (rapor.kritik_stok_urunler || []).map((urun, index) => (
                  <TableRow key={index}>
                    <TableCell>{urun.ad}</TableCell>
                    <TableCell>{urun.kod || '-'}</TableCell>
                    <TableCell align="right">{formatNumber(urun.stok_miktari, 0)}</TableCell>
                    <TableCell align="right">{formatNumber(urun.min_stok_seviyesi, 0)}</TableCell>
                    <TableCell>
                      <Chip 
                        label={urun.stok_durum}
                        color={
                          urun.stok_durum === 'Tükendi' ? 'error' :
                          urun.stok_durum === 'Kritik' ? 'warning' : 'info'
                        }
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default GenelRapor;
