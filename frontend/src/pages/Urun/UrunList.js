import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Inventory as InventoryIcon,
} from '@mui/icons-material';
import { urunAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatNumber, getStokDurumColor, debounce } from '../../utils/helpers';

const UrunList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, hasPermission } = useAuth();
  const [urunList, setUrunList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [stokDurumFilter, setStokDurumFilter] = useState('');
  
  // Stok güncelleme dialog
  const [stokDialog, setStokDialog] = useState({
    open: false,
    urun: null,
    miktar: 0,
    islem: 'Giriş', // Giriş veya Çıkış
  });

  useEffect(() => {
    loadUrunList();
  }, [page, rowsPerPage, stokDurumFilter]);

  const loadUrunList = async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1,
        per_page: rowsPerPage,
      };
      
      if (searchTerm) params.search = searchTerm;
      if (stokDurumFilter) params.stok_durum = stokDurumFilter;

      const response = await urunAPI.getAll(user.sirket_id, params);
      setUrunList(response.data.urunler || []);
      setTotalCount(response.data.total || 0);
    } catch (error) {
      console.error('Ürün listesi yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = debounce((value) => {
    setSearchTerm(value);
    setPage(0);
  }, 500);

  const handleDelete = async (id) => {
    if (!window.confirm('Bu ürünü silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await urunAPI.delete(user.sirket_id, id);
      loadUrunList();
    } catch (error) {
      console.error('Ürün silinemedi:', error);
      alert('Ürün silinemedi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleStokGuncelle = async () => {
    if (!stokDialog.miktar || stokDialog.miktar === 0) {
      alert('Lütfen miktar giriniz');
      return;
    }

    try {
      const miktar = stokDialog.islem === 'Çıkış' ? -Math.abs(stokDialog.miktar) : Math.abs(stokDialog.miktar);
      
      await urunAPI.updateStok(user.sirket_id, stokDialog.urun.urun_id, {
        miktar: miktar,
        aciklama: `${stokDialog.islem} - Manuel güncelleme`
      });
      
      setStokDialog({ open: false, urun: null, miktar: 0, islem: 'Giriş' });
      loadUrunList();
    } catch (error) {
      console.error('Stok güncellenemedi:', error);
      alert('Stok güncellenemedi: ' + (error.response?.data?.message || error.message));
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
          Ürün & Stok Yönetimi
        </Typography>
        {hasPermission('urun', 'yazma') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/urun/yeni')}
          >
            Yeni Ürün
          </Button>
        )}
      </Box>

      {/* Filtreler */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box display="flex" gap={2}>
          <TextField
            placeholder="Ürün ara..."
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
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Stok Durumu</InputLabel>
            <Select
              value={stokDurumFilter}
              label="Stok Durumu"
              onChange={(e) => {
                setStokDurumFilter(e.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Tümü</MenuItem>
              <MenuItem value="Tükendi">Tükendi</MenuItem>
              <MenuItem value="Kritik">Kritik</MenuItem>
              <MenuItem value="Düşük">Düşük</MenuItem>
              <MenuItem value="Normal">Normal</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Tablo */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Ürün Adı</TableCell>
                <TableCell>Kod</TableCell>
                <TableCell align="right">Stok</TableCell>
                <TableCell>Birim</TableCell>
                <TableCell>Stok Durumu</TableCell>
                <TableCell align="right">Birim Fiyat</TableCell>
                <TableCell align="right">KDV %</TableCell>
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
              ) : urunList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    Henüz ürün kaydı bulunmuyor
                  </TableCell>
                </TableRow>
              ) : (
                urunList.map((urun) => (
                  <TableRow key={urun.urun_id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {urun.ad}
                      </Typography>
                    </TableCell>
                    <TableCell>{urun.kod || '-'}</TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium">
                        {formatNumber(urun.stok_miktari || 0)}
                      </Typography>
                    </TableCell>
                    <TableCell>{urun.birim || 'Adet'}</TableCell>
                    <TableCell>
                      <Chip
                        label={urun.stok_durum || 'Normal'}
                        color={getStokDurumColor(urun.stok_durum)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      {formatCurrency(urun.birim_fiyat || 0)}
                    </TableCell>
                    <TableCell align="right">
                      %{formatNumber(urun.kdv_orani || 0, 0)}
                    </TableCell>
                    <TableCell align="center">
                      {hasPermission('urun', 'yazma') && (
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => setStokDialog({
                            open: true,
                            urun: urun,
                            miktar: 0,
                            islem: 'Giriş'
                          })}
                          title="Stok Güncelle"
                        >
                          <InventoryIcon fontSize="small" />
                        </IconButton>
                      )}
                      {hasPermission('urun', 'guncelleme') && (
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/urun/${urun.urun_id}`)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                      {hasPermission('urun', 'silme') && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(urun.urun_id)}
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

      {/* Stok Güncelleme Dialog */}
      <Dialog open={stokDialog.open} onClose={() => setStokDialog({ ...stokDialog, open: false })}>
        <DialogTitle>
          Stok Güncelle - {stokDialog.urun?.ad}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Mevcut Stok: {formatNumber(stokDialog.urun?.stok_miktari || 0)} {stokDialog.urun?.birim}
            </Typography>
            
            <FormControl fullWidth sx={{ mb: 2, mt: 2 }}>
              <InputLabel>İşlem Tipi</InputLabel>
              <Select
                value={stokDialog.islem}
                label="İşlem Tipi"
                onChange={(e) => setStokDialog({ ...stokDialog, islem: e.target.value })}
              >
                <MenuItem value="Giriş">Stok Girişi</MenuItem>
                <MenuItem value="Çıkış">Stok Çıkışı</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              type="number"
              label="Miktar"
              value={stokDialog.miktar}
              onChange={(e) => setStokDialog({ ...stokDialog, miktar: parseFloat(e.target.value) })}
              InputProps={{
                endAdornment: <InputAdornment position="end">{stokDialog.urun?.birim}</InputAdornment>
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStokDialog({ ...stokDialog, open: false })}>
            İptal
          </Button>
          <Button onClick={handleStokGuncelle} variant="contained">
            Güncelle
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UrunList;
