import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Card,
  CardContent,
  CircularProgress,
} from '@mui/material';
import {
  FileDownload as DownloadIcon,
  Assessment as ReportIcon,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { raporAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/helpers';

const KDVRaporu = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [baslangic, setBaslangic] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  );
  const [bitis, setBitis] = useState(new Date().toISOString().split('T')[0]);
  const [rapor, setRapor] = useState(null);

  const loadRapor = async () => {
    setLoading(true);
    try {
      const response = await raporAPI.getKDV(user.sirket_id, baslangic, bitis);
      setRapor(response.data);
    } catch (error) {
      console.error('KDV raporu yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRapor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chartData = rapor ? [
    {
      name: 'Satış KDV',
      'Hesaplanan KDV': rapor.satis_kdv || 0,
    },
    {
      name: 'Alış KDV',
      'İndirilecek KDV': rapor.alis_kdv || 0,
    },
  ] : [];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        KDV Raporu
      </Typography>

      {/* Tarih Filtreleri */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              type="date"
              label="Başlangıç Tarihi"
              value={baslangic}
              onChange={(e) => setBaslangic(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              type="date"
              label="Bitiş Tarihi"
              value={bitis}
              onChange={(e) => setBitis(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<ReportIcon />}
              onClick={loadRapor}
              disabled={loading}
            >
              Rapor Oluştur
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      ) : rapor ? (
        <>
          {/* Özet Kartlar */}
          <Grid container spacing={3} mb={3}>
            <Grid item xs={12} md={4}>
              <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                <CardContent>
                  <Typography color="white" variant="h6" gutterBottom>
                    Satış KDV (Hesaplanan)
                  </Typography>
                  <Typography color="white" variant="h4" fontWeight="bold">
                    {formatCurrency(rapor.satis_kdv || 0)}
                  </Typography>
                  <Typography color="white" variant="body2" mt={1}>
                    Toplam Satış: {formatCurrency(rapor.satis_toplam || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                <CardContent>
                  <Typography color="white" variant="h6" gutterBottom>
                    Alış KDV (İndirilecek)
                  </Typography>
                  <Typography color="white" variant="h4" fontWeight="bold">
                    {formatCurrency(rapor.alis_kdv || 0)}
                  </Typography>
                  <Typography color="white" variant="body2" mt={1}>
                    Toplam Alış: {formatCurrency(rapor.alis_toplam || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ 
                background: (rapor.odenecek_kdv || 0) >= 0 
                  ? 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
                  : 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)'
              }}>
                <CardContent>
                  <Typography color="white" variant="h6" gutterBottom>
                    {(rapor.odenecek_kdv || 0) >= 0 ? 'Ödenecek KDV' : 'İade Alınacak KDV'}
                  </Typography>
                  <Typography color="white" variant="h4" fontWeight="bold">
                    {formatCurrency(Math.abs(rapor.odenecek_kdv || 0))}
                  </Typography>
                  <Typography color="white" variant="body2" mt={1}>
                    {(rapor.odenecek_kdv || 0) >= 0 ? 'Hazineye Ödenecek' : 'Hazineden İade'}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Grafik */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              KDV Dağılımı
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="Hesaplanan KDV" fill="#667eea" />
                <Bar dataKey="İndirilecek KDV" fill="#f5576c" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>

          {/* Detay Tablosu */}
          <Paper>
            <Box p={2} display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">
                KDV Detayı
              </Typography>
              <Button startIcon={<DownloadIcon />} variant="outlined" size="small">
                Excel İndir
              </Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Açıklama</TableCell>
                    <TableCell align="right">Tutar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell><strong>SATIŞ İŞLEMLERİ</strong></TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Toplam Satış Tutarı (KDV Hariç)</TableCell>
                    <TableCell align="right">{formatCurrency(rapor.satis_toplam || 0)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Hesaplanan KDV</TableCell>
                    <TableCell align="right"><strong>{formatCurrency(rapor.satis_kdv || 0)}</strong></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>ALIŞ İŞLEMLERİ</strong></TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Toplam Alış Tutarı (KDV Hariç)</TableCell>
                    <TableCell align="right">{formatCurrency(rapor.alis_toplam || 0)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>İndirilecek KDV</TableCell>
                    <TableCell align="right"><strong>{formatCurrency(rapor.alis_kdv || 0)}</strong></TableCell>
                  </TableRow>
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    <TableCell><strong>NET KDV</strong></TableCell>
                    <TableCell align="right">
                      <Typography variant="h6" color={(rapor.odenecek_kdv || 0) >= 0 ? 'error.main' : 'success.main'}>
                        {formatCurrency(rapor.odenecek_kdv || 0)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </>
      ) : (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            Tarih seçip "Rapor Oluştur" butonuna tıklayın
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default KDVRaporu;
