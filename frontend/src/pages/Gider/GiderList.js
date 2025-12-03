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
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';
import { faturaAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate, getFaturaDurumColor, debounce } from '../../utils/helpers';

const GiderList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, hasPermission } = useAuth();
  const [giderList, setGiderList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [durumFilter, setDurumFilter] = useState('');

  useEffect(() => {
    loadGiderList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage, durumFilter, searchTerm, location.key]);

  const loadGiderList = async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1,
        per_page: rowsPerPage,
        tip: 'Alış', // Giderler için Alış tipini kullan
      };
      
      if (searchTerm) params.search = searchTerm;
      if (durumFilter) params.durum = durumFilter;

      const response = await faturaAPI.getAll(user.sirket_id, params);
      setGiderList(response.data.faturalar || []);
      setTotalCount(response.data.total || 0);
    } catch (error) {
      console.error('Gider listesi yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = debounce((value) => {
    setSearchTerm(value);
    setPage(0);
  }, 500);

  const handleDelete = async (id) => {
    if (!window.confirm('Bu gideri silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await faturaAPI.delete(user.sirket_id, id);
      loadGiderList();
    } catch (error) {
      console.error('Gider silinemedi:', error);
      alert('Gider silinemedi: ' + (error.response?.data?.message || error.message));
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
          Gider Yönetimi
        </Typography>
        {hasPermission('gider', 'yazma') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/gider/yeni')}
          >
            Yeni Gider
          </Button>
        )}
      </Box>

      {/* Filtreler */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box display="flex" gap={2}>
          <TextField
            placeholder="Gider ara (fatura no, cari, açıklama)..."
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
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Durum</InputLabel>
            <Select
              value={durumFilter}
              label="Durum"
              onChange={(e) => {
                setDurumFilter(e.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Tümü</MenuItem>
              <MenuItem value="Beklemede">Beklemede</MenuItem>
              <MenuItem value="Ödendi">Ödendi</MenuItem>
              <MenuItem value="Kısmi Ödendi">Kısmi Ödendi</MenuItem>
              <MenuItem value="İptal">İptal</MenuItem>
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
                <TableCell>Fatura No</TableCell>
                <TableCell>Tedarikçi/Satıcı</TableCell>
                <TableCell>Tarih</TableCell>
                <TableCell>Vade Tarihi</TableCell>
                <TableCell align="right">Tutar</TableCell>
                <TableCell>Durum</TableCell>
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
              ) : giderList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    Henüz gider kaydı bulunmuyor
                  </TableCell>
                </TableRow>
              ) : (
                giderList.map((gider) => (
                  <TableRow key={gider.fatura_id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <ReceiptIcon fontSize="small" color="action" />
                        <Typography variant="body2" fontWeight="medium">
                          {gider.fatura_no}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{gider.cari_ad || '-'}</TableCell>
                    <TableCell>{formatDate(gider.tarih)}</TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        color={new Date(gider.vade_tarihi) < new Date() && gider.durum !== 'Ödendi' ? 'error' : 'inherit'}
                      >
                        {formatDate(gider.vade_tarihi)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium" color="error.main">
                        {formatCurrency(gider.genel_toplam || 0)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={gider.durum}
                        color={getFaturaDurumColor(gider.durum)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 200 }}>
                        {gider.aciklama || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      {hasPermission('gider', 'guncelleme') && gider.durum !== 'Ödendi' && (
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/gider/${gider.fatura_id}`)}
                          title="Düzenle"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                      {hasPermission('gider', 'silme') && gider.durum !== 'Ödendi' && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(gider.fatura_id)}
                          title="Sil"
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
    </Box>
  );
};

export default GiderList;
