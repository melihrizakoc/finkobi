import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  Receipt as ReceiptIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { sirketAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/helpers';

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await sirketAPI.getDashboard(user.sirket_id);
        setDashboard(response.data);
      } catch (error) {
        console.error('Dashboard yüklenemedi:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadDashboard();
  }, [user.sirket_id]);

  if (loading) {
    return <Box p={3}><Typography>Yükleniyor...</Typography></Box>;
  }

  if (!dashboard) {
    return <Box p={3}><Typography color="error">Dashboard verisi yüklenemedi</Typography></Box>;
  }

  const StatCard = ({ title, value, icon, color, trend }) => (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h5" component="div">
              {value}
            </Typography>
            {trend && (
              <Box display="flex" alignItems="center" mt={1}>
                {trend > 0 ? (
                  <TrendingUpIcon color="success" fontSize="small" />
                ) : (
                  <TrendingDownIcon color="error" fontSize="small" />
                )}
                <Typography variant="body2" color={trend > 0 ? 'success.main' : 'error.main'} ml={0.5}>
                  {Math.abs(trend)}%
                </Typography>
              </Box>
            )}
          </Box>
          <Box
            sx={{
              backgroundColor: color,
              borderRadius: 2,
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {/* İstatistik Kartları */}
      <Grid container spacing={3} mb={3}>
        <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6', md: 'span 3' } }}>
          <StatCard
            title="Toplam Nakit"
            value={formatCurrency(dashboard.toplam_nakit || 0)}
            icon={<AccountBalanceIcon sx={{ color: 'white' }} />}
            color="primary.main"
          />
        </Grid>
        <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6', md: 'span 3' } }}>
          <StatCard
            title="Alacaklar"
            value={formatCurrency(dashboard.toplam_alacak || 0)}
            icon={<TrendingUpIcon sx={{ color: 'white' }} />}
            color="success.main"
          />
        </Grid>
        <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6', md: 'span 3' } }}>
          <StatCard
            title="Borçlar"
            value={formatCurrency(dashboard.toplam_borc || 0)}
            icon={<TrendingDownIcon sx={{ color: 'white' }} />}
            color="error.main"
          />
        </Grid>
        <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6', md: 'span 3' } }}>
          <StatCard
            title="Net Bakiye"
            value={formatCurrency(dashboard.net_bakiye || 0)}
            icon={<ReceiptIcon sx={{ color: 'white' }} />}
            color="info.main"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Nakit Akışı Grafiği */}
        <Grid sx={{ gridColumn: { xs: 'span 12', md: 'span 8' } }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Nakit Akışı (Son 6 Ay)
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dashboard.nakit_akisi || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="ay" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Line type="monotone" dataKey="tahsilat" stroke="#4caf50" name="Tahsilat" />
                <Line type="monotone" dataKey="odeme" stroke="#f44336" name="Ödeme" />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Cari Bakiye Özeti */}
        <Grid sx={{ gridColumn: { xs: 'span 12', md: 'span 4' } }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Cari Bakiye Özeti
            </Typography>
            {(dashboard.cari_bakiye_ozeti || []).length > 0 ? (
              (dashboard.cari_bakiye_ozeti || []).map((cari) => (
                <Box key={cari.id} mb={2}>
                  <Typography variant="body2" color="textSecondary">
                    {cari.unvan}
                  </Typography>
                  <Typography
                    variant="h6"
                    color={cari.bakiye > 0 ? 'success.main' : 'error.main'}
                  >
                    {formatCurrency(cari.bakiye)}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
                Henüz cari kaydı bulunmuyor
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Vadesi Gelen Faturalar */}
        <Grid sx={{ gridColumn: 'span 12' }}>
          <Paper sx={{ p: 2 }}>
            <Box display="flex" alignItems="center" mb={2}>
              <WarningIcon color="warning" sx={{ mr: 1 }} />
              <Typography variant="h6">
                Vadesi Gelen Faturalar (Önümüzdeki 7 Gün)
              </Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Fatura No</TableCell>
                    <TableCell>Cari</TableCell>
                    <TableCell>Tutar</TableCell>
                    <TableCell>Vade Tarihi</TableCell>
                    <TableCell>Durum</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(dashboard.vadesi_gelen_faturalar || []).map((fatura) => (
                    <TableRow key={fatura.id}>
                      <TableCell>{fatura.fatura_no}</TableCell>
                      <TableCell>{fatura.cari_unvan}</TableCell>
                      <TableCell>{formatCurrency(fatura.toplam_tutar)}</TableCell>
                      <TableCell>{formatDate(fatura.vade_tarihi)}</TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          color={
                            fatura.kalan_tutar > 0
                              ? 'warning.main'
                              : 'success.main'
                          }
                        >
                          {fatura.kalan_tutar > 0
                            ? `Kalan: ${formatCurrency(fatura.kalan_tutar)}`
                            : 'Ödendi'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(dashboard.vadesi_gelen_faturalar || []).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        Vadesi gelen fatura bulunmuyor
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
