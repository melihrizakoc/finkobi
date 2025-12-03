import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Autocomplete,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  TrendingUp as TahsilatIcon,
  TrendingDown as OdemeIcon,
} from '@mui/icons-material';
import { tahsilatOdemeAPI, bankaKasaAPI, cariAPI, faturaAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate, debounce } from '../../utils/helpers';

const TahsilatOdemeList = () => {
  const location = useLocation();
  const { user, hasPermission } = useAuth();
  const [islemler, setIslemler] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [tipFilter, setTipFilter] = useState('');
  
  // Dialog için state
  const [openDialog, setOpenDialog] = useState(false);
  const [hesaplar, setHesaplar] = useState([]);
  const [cariler, setCariler] = useState([]);
  const [faturalar, setFaturalar] = useState([]);
  const [formData, setFormData] = useState({
    tip: 'Tahsilat',
    hesap_id: null,
    cari_id: null,
    fatura_id: null,
    tutar: 0,
    tarih: new Date().toISOString().split('T')[0],
    aciklama: '',
  });

  useEffect(() => {
    loadIslemler();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage, tipFilter, searchTerm, location.key]);

  const loadIslemler = async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1,
        per_page: rowsPerPage,
      };
      
      if (searchTerm) params.search = searchTerm;
      if (tipFilter) params.tip = tipFilter;

      const response = await tahsilatOdemeAPI.getAll(user.sirket_id, params);
      setIslemler(response.data.islemler || []);
      setTotalCount(response.data.total || 0);
    } catch (error) {
      console.error('İşlemler yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = debounce((value) => {
    setSearchTerm(value);
    setPage(0);
  }, 500);

  const handleOpenDialog = async () => {
    try {
      // Hesapları yükle
      const hesapResponse = await bankaKasaAPI.getAll(user.sirket_id);
      setHesaplar(hesapResponse.data.hesaplar || []);

      // Carileri yükle
      const cariResponse = await cariAPI.getAll(user.sirket_id, { per_page: 1000 });
      setCariler(cariResponse.data.cariler || []);

      setOpenDialog(true);
    } catch (error) {
      console.error('Veriler yüklenemedi:', error);
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      tip: 'Tahsilat',
      hesap_id: null,
      cari_id: null,
      fatura_id: null,
      tutar: 0,
      tarih: new Date().toISOString().split('T')[0],
      aciklama: '',
    });
    setFaturalar([]);
  };

  const handleCariChange = async (cariId) => {
    setFormData({ ...formData, cari_id: cariId, fatura_id: null });
    
    if (cariId) {
      try {
        // Seçilen cariye ait faturaları yükle
        const response = await faturaAPI.getAll(user.sirket_id, {
          cari_id: cariId,
          durum: 'Beklemede',
          per_page: 100,
        });
        setFaturalar(response.data.faturalar || []);
      } catch (error) {
        console.error('Faturalar yüklenemedi:', error);
      }
    } else {
      setFaturalar([]);
    }
  };

  const handleSubmit = async () => {
    if (!formData.hesap_id || !formData.tutar || formData.tutar <= 0) {
      alert('Lütfen gerekli alanları doldurun');
      return;
    }

    try {
      await tahsilatOdemeAPI.create(user.sirket_id, formData);
      handleCloseDialog();
      loadIslemler();
    } catch (error) {
      console.error('İşlem kaydedilemedi:', error);
      alert('İşlem kaydedilemedi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bu işlemi silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await tahsilatOdemeAPI.delete(user.sirket_id, id);
      loadIslemler();
    } catch (error) {
      console.error('İşlem silinemedi:', error);
      alert('İşlem silinemedi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Tahsilat ve Ödemeler
        </Typography>
        {hasPermission('nakit', 'yazma') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenDialog}
          >
            Yeni İşlem
          </Button>
        )}
      </Box>

      {/* Filtreler */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box display="flex" gap={2}>
          <TextField
            placeholder="İşlem ara..."
            size="small"
            sx={{ flexGrow: 1 }}
            onChange={(e) => handleSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            select
            size="small"
            label="Tip"
            value={tipFilter}
            onChange={(e) => {
              setTipFilter(e.target.value);
              setPage(0);
            }}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">Tümü</MenuItem>
            <MenuItem value="Tahsilat">Tahsilat</MenuItem>
            <MenuItem value="Ödeme">Ödeme</MenuItem>
          </TextField>
        </Box>
      </Paper>

      {/* Tablo */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Tarih</TableCell>
                <TableCell>Tip</TableCell>
                <TableCell>Hesap</TableCell>
                <TableCell>Cari</TableCell>
                <TableCell>Fatura No</TableCell>
                <TableCell align="right">Tutar</TableCell>
                <TableCell>Açıklama</TableCell>
                <TableCell align="center">İşlemler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : islemler.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    Henüz işlem kaydı bulunmuyor
                  </TableCell>
                </TableRow>
              ) : (
                islemler.map((islem) => (
                  <TableRow key={islem.islem_id} hover>
                    <TableCell>{formatDate(islem.tarih)}</TableCell>
                    <TableCell>
                      <Chip
                        icon={islem.tip === 'Tahsilat' ? <TahsilatIcon /> : <OdemeIcon />}
                        label={islem.tip}
                        color={islem.tip === 'Tahsilat' ? 'success' : 'error'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{islem.hesap_ad || '-'}</TableCell>
                    <TableCell>{islem.cari_ad || '-'}</TableCell>
                    <TableCell>{islem.fatura_no || '-'}</TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        fontWeight="medium"
                        color={islem.tip === 'Tahsilat' ? 'success.main' : 'error.main'}
                      >
                        {islem.tip === 'Tahsilat' ? '+' : '-'}
                        {formatCurrency(islem.tutar || 0)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 200 }}>
                        {islem.aciklama || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      {hasPermission('nakit', 'silme') && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(islem.islem_id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={totalCount}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[10, 25, 50, 100]}
          labelRowsPerPage="Sayfa başına:"
        />
      </Paper>

      {/* Yeni İşlem Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Yeni İşlem</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              select
              label="İşlem Tipi"
              value={formData.tip}
              onChange={(e) => setFormData({ ...formData, tip: e.target.value })}
            >
              <MenuItem value="Tahsilat">Tahsilat (Gelen Para)</MenuItem>
              <MenuItem value="Ödeme">Ödeme (Giden Para)</MenuItem>
            </TextField>

            <Autocomplete
              options={hesaplar}
              getOptionLabel={(option) => `${option.ad} (${option.tip})`}
              onChange={(e, newValue) => {
                setFormData({ ...formData, hesap_id: newValue?.hesap_id || null });
              }}
              renderInput={(params) => (
                <TextField {...params} label="Hesap" required />
              )}
            />

            <TextField
              fullWidth
              type="number"
              label="Tutar"
              value={formData.tutar}
              onChange={(e) => setFormData({ ...formData, tutar: parseFloat(e.target.value) || 0 })}
              inputProps={{ step: 0.01, min: 0 }}
              required
            />

            <TextField
              fullWidth
              type="date"
              label="Tarih"
              value={formData.tarih}
              onChange={(e) => setFormData({ ...formData, tarih: e.target.value })}
              InputLabelProps={{ shrink: true }}
              required
            />

            <Autocomplete
              options={cariler}
              getOptionLabel={(option) => `${option.unvan} (${option.tip})`}
              onChange={(e, newValue) => handleCariChange(newValue?.cari_id || null)}
              renderInput={(params) => (
                <TextField {...params} label="Cari (Opsiyonel)" />
              )}
            />

            {faturalar.length > 0 && (
              <Autocomplete
                options={faturalar}
                getOptionLabel={(option) => `${option.fatura_no} - ${formatCurrency(option.genel_toplam)}`}
                onChange={(e, newValue) => {
                  setFormData({ ...formData, fatura_id: newValue?.fatura_id || null });
                }}
                renderInput={(params) => (
                  <TextField {...params} label="Fatura (Opsiyonel)" helperText="Bu işlem faturaya bağlanacak" />
                )}
              />
            )}

            <TextField
              fullWidth
              multiline
              rows={2}
              label="Açıklama"
              value={formData.aciklama}
              onChange={(e) => setFormData({ ...formData, aciklama: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>İptal</Button>
          <Button onClick={handleSubmit} variant="contained">
            Kaydet
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TahsilatOdemeList;
