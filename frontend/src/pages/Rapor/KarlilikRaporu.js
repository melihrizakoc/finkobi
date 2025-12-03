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
  Assessment as ReportIcon,
  TrendingUp as ProfitIcon,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { raporAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/helpers';

const KarlilikRaporu = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [baslangic, setBaslangic] = useState(
    new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0]
  );
  const [bitis, setBitis] = useState(new Date().toISOString().split('T')[0]);
  const [rapor, setRapor] = useState(null);

  const loadRapor = async () => {
    setLoading(true);
    try {
      const response = await raporAPI.getKarlilik(user.sirket_id, baslangic, bitis);
      setRapor(response.data);
    } catch (error) {
      console.error('Karlılık raporu yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRapor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const karMarji = rapor?.toplam_gelir > 0 
    ? ((rapor.net_kar || 0) / rapor.toplam_gelir * 100).toFixed(2)
    : 0;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Karlılık Raporu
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
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Toplam Gelir
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" color="success.main">
                    {formatCurrency(rapor.toplam_gelir || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Toplam Gider
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" color="error.main">
                    {formatCurrency(rapor.toplam_gider || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card sx={{ bgcolor: (rapor.net_kar || 0) >= 0 ? 'success.light' : 'error.light' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" gap={1}>
                    <ProfitIcon />
                    <Typography color="text.secondary" variant="body2">
                      Net Kar/Zarar
                    </Typography>
                  </Box>
                  <Typography variant="h5" fontWeight="bold">
                    {formatCurrency(rapor.net_kar || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Kar Marjı
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" color={karMarji >= 0 ? 'success.main' : 'error.main'}>
                    %{karMarji}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Aylık Grafik */}
          {rapor.aylik_dagilim && rapor.aylik_dagilim.length > 0 && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Aylık Gelir-Gider Dağılımı
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={rapor.aylik_dagilim}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="ay" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="gelir" stroke="#4caf50" strokeWidth={2} name="Gelir" />
                  <Line type="monotone" dataKey="gider" stroke="#f44336" strokeWidth={2} name="Gider" />
                  <Line type="monotone" dataKey="kar" stroke="#2196f3" strokeWidth={2} name="Kar" />
                </LineChart>
              </ResponsiveContainer>
            </Paper>
          )}

          {/* Detay Tablosu */}
          <Paper>
            <Box p={2}>
              <Typography variant="h6" gutterBottom>
                Gelir-Gider Detayı
              </Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Kategori</TableCell>
                    <TableCell align="right">Tutar</TableCell>
                    <TableCell align="right">Oran</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow sx={{ bgcolor: 'success.50' }}>
                    <TableCell><strong>GELİRLER</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(rapor.toplam_gelir || 0)}</strong></TableCell>
                    <TableCell align="right"><strong>100%</strong></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Satış Gelirleri</TableCell>
                    <TableCell align="right">{formatCurrency(rapor.satis_geliri || 0)}</TableCell>
                    <TableCell align="right">
                      {rapor.toplam_gelir > 0 ? ((rapor.satis_geliri / rapor.toplam_gelir) * 100).toFixed(1) : 0}%
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Diğer Gelirler</TableCell>
                    <TableCell align="right">{formatCurrency((rapor.toplam_gelir - rapor.satis_geliri) || 0)}</TableCell>
                    <TableCell align="right">
                      {rapor.toplam_gelir > 0 ? (((rapor.toplam_gelir - rapor.satis_geliri) / rapor.toplam_gelir) * 100).toFixed(1) : 0}%
                    </TableCell>
                  </TableRow>
                  <TableRow sx={{ bgcolor: 'error.50' }}>
                    <TableCell><strong>GİDERLER</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(rapor.toplam_gider || 0)}</strong></TableCell>
                    <TableCell align="right">
                      <strong>{rapor.toplam_gelir > 0 ? ((rapor.toplam_gider / rapor.toplam_gelir) * 100).toFixed(1) : 0}%</strong>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Alış Giderleri</TableCell>
                    <TableCell align="right">{formatCurrency(rapor.alis_gideri || 0)}</TableCell>
                    <TableCell align="right">
                      {rapor.toplam_gelir > 0 ? ((rapor.alis_gideri / rapor.toplam_gelir) * 100).toFixed(1) : 0}%
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Genel Giderler</TableCell>
                    <TableCell align="right">{formatCurrency((rapor.toplam_gider - rapor.alis_gideri) || 0)}</TableCell>
                    <TableCell align="right">
                      {rapor.toplam_gelir > 0 ? (((rapor.toplam_gider - rapor.alis_gideri) / rapor.toplam_gelir) * 100).toFixed(1) : 0}%
                    </TableCell>
                  </TableRow>
                  <TableRow sx={{ bgcolor: (rapor.net_kar || 0) >= 0 ? 'success.100' : 'error.100' }}>
                    <TableCell><strong>NET KAR/ZARAR</strong></TableCell>
                    <TableCell align="right">
                      <Typography variant="h6" fontWeight="bold" color={(rapor.net_kar || 0) >= 0 ? 'success.main' : 'error.main'}>
                        {formatCurrency(rapor.net_kar || 0)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="h6" fontWeight="bold" color={(rapor.net_kar || 0) >= 0 ? 'success.main' : 'error.main'}>
                        %{karMarji}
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

export default KarlilikRaporu;
